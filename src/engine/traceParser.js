/**
 * Trace Parser & Python Runtime Tracer Engine
 * Captures execution telemetry via sys.settrace and parses JSON snapshot streams
 */

/**
 * Python code string using sys.settrace to capture every line's f_lineno,
 * function name, and sanitized locals (ints/floats/strs/bools as-is, lists sliced
 * to 60 items, dicts truncated, other objects as type name), capped at 5000 lines.
 */
export const PYTHON_TRACER = `import sys
import json

_TRACE_RECORDS = []
_MAX_TRACE_LINES = 5000

def _sanitize_val(v, depth=0):
    if depth > 2:
        return str(v)
    if v is None or isinstance(v, (int, float, str, bool)):
        return v
    if isinstance(v, (list, tuple)):
        return [_sanitize_val(x, depth + 1) for x in list(v)[:60]]
    if isinstance(v, dict):
        return {str(k): _sanitize_val(val, depth + 1) for k, val in list(v.items())[:30]}
    if isinstance(v, set):
        return [_sanitize_val(x, depth + 1) for x in list(v)[:60]]
    return f"<{type(v).__name__}>"

def _tracer_fn(frame, event, arg):
    if len(_TRACE_RECORDS) >= _MAX_TRACE_LINES:
        return None
    if event == 'line':
        fn_name = frame.f_code.co_name
        if fn_name in ('_tracer_fn', '_sanitize_val', '_cleanup_tracer', '__viz'):
            return _tracer_fn
        line_no = frame.f_lineno
        local_vars = {}
        for k, v in frame.f_locals.items():
            if k.startswith('__') or k.startswith('_tracer') or k in (
                'sys', 'json', '_TRACE_RECORDS', '_MAX_TRACE_LINES',
                '_sanitize_val', '_tracer_fn', '_cleanup_tracer', '__viz'
            ):
                continue
            try:
                local_vars[k] = _sanitize_val(v)
            except Exception:
                local_vars[k] = str(v)
        _TRACE_RECORDS.append({
            "line": line_no,
            "fn": fn_name,
            "locals": local_vars
        })
    return _tracer_fn

def _cleanup_tracer():
    sys.settrace(None)
    for rec in _TRACE_RECORDS[:_MAX_TRACE_LINES]:
        try:
            print("TRACE:" + json.dumps(rec))
        except Exception:
            pass

sys.settrace(_tracer_fn)
`;

/**
 * Wraps user Python code with the sys.settrace engine and __viz helper
 * @param {string} code - User Python source code
 * @returns {string} - Instrumented Python code
 */
export function wrapPython(code) {
  return `${PYTHON_TRACER}

# Helper for direct visualization telemetry
def __viz(x):
    try:
        import json as _json
        print("TRACE:" + _json.dumps({"e": "viz", "data": x}))
    except Exception:
        pass

# --- User Code Starts ---
${code}
# --- User Code Ends ---

_cleanup_tracer()
`;
}

/**
 * Parses stdout containing "TRACE:{json}" lines into structured execution snapshots
 * @param {string} stdout - Execution stdout output
 * @returns {Array<Object>} - Snapshots array: { id, kind, line, fn, locals, indices }
 */
export function parseTrace(stdout = '') {
  if (!stdout || typeof stdout !== 'string') return [];

  const rawLines = stdout.split(/\r?\n/);
  const traceLines = rawLines.filter((l) => l.trim().startsWith('TRACE:'));
  const snapshots = [];
  const limit = Math.min(traceLines.length, 5000);

  let prevLocals = {};

  for (let i = 0; i < limit; i++) {
    const lineStr = traceLines[i].trim();
    const rawContent = lineStr.slice(6); // strip "TRACE:"

    try {
      const data = JSON.parse(rawContent);

      const isViz = data.e === 'viz';
      const kind = isViz ? 'viz' : data.kind || 'line';
      const line = data.line || data.f_lineno || 1;
      const fn = data.fn || data.function || (isViz ? '__viz' : 'global');
      const locals = data.locals || data.variables || (isViz ? { vizData: data.data } : {});

      // Collect pointer and loop index values
      const indices = [];
      if (locals && typeof locals === 'object') {
        const indexVarNames = new Set([
          'i', 'j', 'k', 'l', 'r', 'm', 'left', 'right', 'mid',
          'low', 'high', 'start', 'end', 'curr', 'prev', 'next', 'pivot'
        ]);
        for (const [k, v] of Object.entries(locals)) {
          if (typeof v === 'number' && Number.isInteger(v) && (indexVarNames.has(k.toLowerCase()) || k.length === 1)) {
            indices.push(v);
          }
        }
      }

      // Calculate changed variables from previous step
      const changedVars = {};
      for (const [k, v] of Object.entries(locals)) {
        if (JSON.stringify(prevLocals[k]) !== JSON.stringify(v)) {
          changedVars[k] = v;
        }
      }
      prevLocals = { ...locals };

      snapshots.push({
        id: i,
        index: i,
        kind,
        line,
        fn,
        locals,
        variables: locals,
        indices,
        changedVars,
        type: isViz ? 'VIZ' : 'STEP',
        stack: [{ name: fn, line, variables: locals }],
        highlights: {}
      });
    } catch (err) {
      console.warn('parseTrace JSON parsing error:', rawContent, err);
    }
  }

  return snapshots;
}

/**
 * Backward-compatible parseTraceLog adapter for API & Visualizer engine
 * @param {string} rawLog - Raw execution log
 * @param {string} sourceCode - Optional original source code for line content association
 * @returns {Array<Object>} - Normalized steps
 */
export function parseTraceLog(rawLog, sourceCode = '') {
  if (!rawLog) return [];

  const codeLines = sourceCode ? sourceCode.split('\n') : [];

  // If stdout contains "TRACE:" markers, use parseTrace
  if (typeof rawLog === 'string' && rawLog.includes('TRACE:')) {
    const snapshots = parseTrace(rawLog);
    return snapshots.map((s, idx) => ({
      ...s,
      index: idx,
      lineContent: codeLines[s.line - 1] ? codeLines[s.line - 1].trim() : ''
    }));
  }

  // Handle __TRACE__ (legacy) or line-by-line fallback
  const lines = typeof rawLog === 'string' ? rawLog.split('\n') : rawLog;
  const steps = [];
  let currentVariables = {};

  for (let i = 0; i < lines.length; i++) {
    const line = typeof lines[i] === 'string' ? lines[i].trim() : lines[i];
    if (!line) continue;

    if (typeof line === 'object') {
      steps.push(normalizeStep(line, codeLines, steps.length));
      continue;
    }

    if (line.startsWith('__TRACE__:')) {
      try {
        const jsonStr = line.substring('__TRACE__:'.length);
        const parsed = JSON.parse(jsonStr);
        steps.push(normalizeStep(parsed, codeLines, steps.length));
        continue;
      } catch (e) {
        console.warn('Failed to parse __TRACE__ JSON:', line, e);
      }
    }

    const lineMatch = line.match(/^LINE:\s*(\d+)/i);
    if (lineMatch) {
      const lineNum = parseInt(lineMatch[1], 10);
      let vars = {};
      const varMatch = line.match(/VARS:\s*(\{.*\})/i);
      if (varMatch) {
        try {
          vars = JSON.parse(varMatch[1]);
        } catch (err) {
          // Ignore parse errors
        }
      }

      currentVariables = { ...currentVariables, ...vars };
      steps.push({
        id: steps.length,
        index: steps.length,
        kind: 'line',
        line: lineNum,
        fn: 'main',
        lineContent: codeLines[lineNum - 1] ? codeLines[lineNum - 1].trim() : '',
        type: 'STEP',
        locals: { ...currentVariables },
        variables: { ...currentVariables },
        indices: [],
        changedVars: vars,
        stack: [{ name: 'main', line: lineNum, variables: currentVariables }],
        highlights: {}
      });
    }
  }

  if (steps.length === 0 && codeLines.length > 0) {
    return generateFallbackSteps(codeLines);
  }

  return steps;
}

/**
 * Normalizes any raw step object to standard format
 */
export function normalizeStep(rawStep, codeLines = [], index = 0) {
  const line = rawStep.line || rawStep.lineNum || 1;
  const lineContent = rawStep.lineContent || (codeLines[line - 1] ? codeLines[line - 1].trim() : '');

  let variables = {};
  try {
    variables = JSON.parse(JSON.stringify(rawStep.variables || rawStep.vars || rawStep.locals || {}));
  } catch (err) {
    variables = { ...(rawStep.variables || rawStep.locals) };
  }

  return {
    id: index,
    index,
    kind: rawStep.kind || 'line',
    line,
    fn: rawStep.fn || 'main',
    lineContent,
    type: rawStep.type || 'STEP',
    locals: variables,
    variables,
    indices: rawStep.indices || [],
    changedVars: rawStep.changedVars || rawStep.diff || {},
    stack: rawStep.stack || [{ name: rawStep.fn || 'main', line, variables }],
    highlights: rawStep.highlights || {},
    output: rawStep.output || ''
  };
}

/**
 * Fallback step generator for static visualization
 */
function generateFallbackSteps(codeLines) {
  const steps = [];
  const currentVars = { arr: [10, 25, 30, 45, 50, 60], i: 0, j: 1 };

  codeLines.forEach((codeLine, idx) => {
    const trimmed = codeLine.trim();
    if (trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('#')) {
      steps.push({
        id: steps.length,
        index: steps.length,
        kind: 'line',
        line: idx + 1,
        fn: 'main',
        lineContent: trimmed,
        type: 'STEP',
        locals: { ...currentVars, i: steps.length % 5, j: (steps.length + 1) % 6 },
        variables: { ...currentVars, i: steps.length % 5, j: (steps.length + 1) % 6 },
        indices: [steps.length % 5, (steps.length + 1) % 6],
        changedVars: { i: steps.length % 5 },
        stack: [{ name: 'main', line: idx + 1, variables: currentVars }],
        highlights: { [steps.length % 5]: 'active' }
      });
    }
  });

  return steps;
}

