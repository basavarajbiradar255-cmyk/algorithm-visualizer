/**
 * In-Browser JavaScript Tracing Engine
 * Executes JavaScript code locally in a secure new Function sandbox,
 * captures timeline snapshots after variable declarations and assignments via JSON deep clone,
 * and records runtime errors as error snapshots.
 */

import { normalizeStep } from './traceParser.js';

const MAX_SNAPSHOTS = 5000; // Protection against infinite loops

/**
 * Safely deep-clones values using JSON serialization with fallback for circular structures
 */
function safeJsonClone(val, seen = new WeakSet()) {
  if (val === null || val === undefined || typeof val !== 'object') {
    return val;
  }
  if (typeof val === 'function') {
    return `[Function: ${val.name || 'anonymous'}]`;
  }
  if (seen.has(val)) {
    return '[Circular]';
  }
  seen.add(val);

  if (Array.isArray(val)) {
    return val.map((item) => safeJsonClone(item, seen));
  }

  const copy = {};
  for (const [key, value] of Object.entries(val)) {
    if (key.startsWith('__')) continue;
    copy[key] = safeJsonClone(value, seen);
  }
  return copy;
}

/**
 * Deep clones scope variables via JSON clone
 */
function cloneScope(scopeObj) {
  if (!scopeObj || typeof scopeObj !== 'object') return {};
  const cloned = {};
  for (const [k, v] of Object.entries(scopeObj)) {
    if (k.startsWith('__') || typeof v === 'function') continue;
    try {
      cloned[k] = JSON.parse(JSON.stringify(v));
    } catch (err) {
      cloned[k] = safeJsonClone(v);
    }
  }
  return cloned;
}

/**
 * Regex-based code instrumentor that inserts __snapshot__ probes
 * after let/const/var declarations and key statement transitions
 */
function transformCodeWithProbes(code) {
  const lines = code.split('\n');
  const instrumented = [];

  // Extract all declared variable names to capture in scope
  const declaredVars = new Set();
  const varDeclRegex = /(?:let|const|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
  let match;
  while ((match = varDeclRegex.exec(code)) !== null) {
    declaredVars.add(match[1]);
  }

  // Also include function declarations and common loop variables
  const fnDeclRegex = /function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
  while ((match = fnDeclRegex.exec(code)) !== null) {
    declaredVars.add(match[1]);
  }

  const varList = Array.from(declaredVars);
  const scopeCapture = `{ ${varList
    .map((v) => `${v}: (typeof ${v} !== 'undefined' ? ${v} : undefined)`)
    .join(', ')} }`;

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const line = lines[i];
    const trimmed = line.trim();

    // Skip empty lines or pure comment lines
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      instrumented.push(line);
      continue;
    }

    // Function declaration: push stack frame
    const fnMatch = trimmed.match(/^function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(([^)]*)\)\s*\{?/);
    if (fnMatch) {
      const fnName = fnMatch[1];
      instrumented.push(line);
      instrumented.push(`  __pushFrame__('${fnName}', ${lineNum});`);
      instrumented.push(`  __snapshot__(${lineNum}, ${scopeCapture}, { kind: 'step', type: 'CALL' });`);
      continue;
    }

    // Return statement: record return before exiting
    if (trimmed.startsWith('return ') || trimmed === 'return;' || trimmed === 'return') {
      instrumented.push(`__snapshot__(${lineNum}, ${scopeCapture}, { kind: 'step', type: 'RETURN' });`);
      instrumented.push(`__popFrame__(${lineNum});`);
      instrumented.push(line);
      continue;
    }

    // For loops / While loops: probe on loop condition evaluation
    if (trimmed.startsWith('for ') || trimmed.startsWith('for(') || trimmed.startsWith('while ') || trimmed.startsWith('while(')) {
      instrumented.push(`__snapshot__(${lineNum}, ${scopeCapture}, { kind: 'step', type: 'COMPARE' });`);
      instrumented.push(line);
      continue;
    }

    // Let / const / var declarations and statements: insert snapshot probe after execution
    instrumented.push(line);
    if (
      trimmed.startsWith('let ') ||
      trimmed.startsWith('const ') ||
      trimmed.startsWith('var ') ||
      trimmed.endsWith(';') ||
      trimmed.endsWith('}')
    ) {
      instrumented.push(`__snapshot__(${lineNum}, ${scopeCapture}, { kind: 'step', type: 'ASSIGN' });`);
    }
  }

  return instrumented.join('\n');
}

/**
 * Executes JavaScript code in the browser sandbox and captures execution snapshots
 * @param {string} code - Source JavaScript code
 * @returns {{ snapshots: Array<Object>, logs: Array<string> }}
 */
export function runInBrowser(code) {
  if (!code || typeof code !== 'string') {
    return { snapshots: [], logs: [], steps: [] };
  }

  const codeLines = code.split('\n');
  const snapshots = [];
  const logs = [];
  const callStack = [{ name: 'global', line: 1, variables: {} }];
  let lastScope = {};

  const pointerVarNames = new Set([
    'i', 'j', 'k', 'l', 'r', 'm', 'left', 'right', 'mid',
    'low', 'high', 'start', 'end', 'curr', 'prev', 'next', 'pivot'
  ]);

  // Snapshot recording probe
  function recordSnapshot(line, scopeVars = {}, extra = {}) {
    if (snapshots.length >= MAX_SNAPSHOTS) {
      if (snapshots.length === MAX_SNAPSHOTS) {
        logs.push(`[Visualizer Warning]: Maximum execution snapshots (${MAX_SNAPSHOTS}) reached.`);
      }
      return;
    }

    const clonedLocals = cloneScope(scopeVars);
    const lineContent = codeLines[line - 1] ? codeLines[line - 1].trim() : '';

    // Calculate changed variables
    const changedVars = {};
    for (const [k, v] of Object.entries(clonedLocals)) {
      if (JSON.stringify(lastScope[k]) !== JSON.stringify(v)) {
        changedVars[k] = v;
      }
    }
    lastScope = { ...clonedLocals };

    // Extract active pointers / loop index values
    const indices = [];
    for (const [k, v] of Object.entries(clonedLocals)) {
      if (typeof v === 'number' && Number.isInteger(v) && (pointerVarNames.has(k.toLowerCase()) || k.length === 1)) {
        indices.push(v);
      }
    }

    const currentFn = callStack[callStack.length - 1]?.name || 'global';
    const currentFrame = callStack[callStack.length - 1] || { name: 'global', line };
    currentFrame.line = line;
    currentFrame.variables = clonedLocals;

    const snapshot = {
      id: snapshots.length,
      index: snapshots.length,
      kind: extra.kind || 'step',
      line,
      fn: currentFn,
      locals: clonedLocals,
      variables: clonedLocals,
      indices,
      changedVars,
      lineContent,
      type: extra.type || 'STEP',
      stack: safeJsonClone(callStack),
      highlights: extra.highlights || {},
      output: extra.output || (logs.length > 0 ? logs[logs.length - 1] : '')
    };

    snapshots.push(normalizeStep(snapshot, codeLines, snapshots.length));
  }

  // Instrument code with snapshot hooks
  const instrumentedCode = transformCodeWithProbes(code);

  // Setup sandbox environment for new Function execution
  const sandbox = {
    console: {
      log: (...args) => {
        const msg = args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
        logs.push(msg);
        recordSnapshot(1, {}, { kind: 'log', type: 'PRINT', output: msg });
      },
      warn: (...args) => logs.push(`[WARN]: ${args.join(' ')}`),
      error: (...args) => logs.push(`[ERROR]: ${args.join(' ')}`),
      info: (...args) => logs.push(`[INFO]: ${args.join(' ')}`)
    },
    __snapshot__: (line, scopeVars, extra) => {
      recordSnapshot(line, scopeVars, extra);
    },
    __pushFrame__: (fnName, line) => {
      callStack.push({ name: fnName, line, variables: {} });
    },
    __popFrame__: () => {
      if (callStack.length > 1) {
        callStack.pop();
      }
    },
    ListNode: (val, next = null) => ({ val, next }),
    TreeNode: (val, left = null, right = null) => ({ val, left, right }),
    Math,
    Array,
    Object,
    Number,
    String,
    Boolean,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    Set,
    Map
  };

  try {
    // Run locally via new Function (never using eval on network strings)
    const sandboxParamNames = Object.keys(sandbox);
    const sandboxParamValues = Object.values(sandbox);
    const runner = new Function(...sandboxParamNames, instrumentedCode);
    runner(...sandboxParamValues);
  } catch (err) {
    logs.push(`Runtime Error: ${err.message}`);
    snapshots.push({
      id: snapshots.length,
      index: snapshots.length,
      kind: 'error',
      line: 1,
      fn: 'error',
      locals: {},
      variables: {},
      indices: [],
      changedVars: {},
      lineContent: 'Runtime Error',
      type: 'ERROR',
      error: err.message,
      stack: [{ name: 'error', line: 1, variables: {} }],
      output: `Error: ${err.message}`
    });
  }

  // Ensure at least one initial snapshot exists if none recorded
  if (snapshots.length === 0) {
    snapshots.push({
      id: 0,
      index: 0,
      kind: 'step',
      line: 1,
      fn: 'main',
      locals: {},
      variables: {},
      indices: [],
      changedVars: {},
      lineContent: codeLines[0] || '// Execution complete',
      type: 'STEP',
      stack: [{ name: 'main', line: 1, variables: {} }],
      output: 'Execution ready.'
    });
  }

  return {
    snapshots,
    steps: snapshots, // compatibility alias
    logs,
    totalSteps: snapshots.length
  };
}

// Backward-compatibility alias
export const executeJavaScriptTrace = runInBrowser;

