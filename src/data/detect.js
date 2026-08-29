/**
 * Data Structure Classifier and Language Detector
 * Inspects source code to detect language and step variables for D3.js rendering
 */

/**
 * Detect programming language from code snippet by scoring regex patterns
 * @param {string} code - The source code to inspect
 * @returns {string|null} - The detected language key or null if unknown
 */
export function detectLanguage(code) {
  if (!code || typeof code !== 'string') return null;
  const trimmed = code.trim();
  if (!trimmed) return null;

  const rules = {
    python: [
      { pattern: /def\s+[a-zA-Z_]\w*\s*\(.*?\)\s*:/, weight: 8 },
      { pattern: /import\s+(?:numpy|math|sys|os|re|collections|itertools|heapq|json|random|typing)\b/, weight: 7 },
      { pattern: /from\s+[a-zA-Z_]\w*\s+import\s+/, weight: 6 },
      { pattern: /print\s*\([^;]*\)(?!\s*;)/, weight: 5 },
      { pattern: /elif\s+.*?:/, weight: 6 },
      { pattern: /if\s+__name__\s*==\s*['"]__main__['"]:/, weight: 10 },
      { pattern: /^\s*#.*$/m, weight: 1 }
    ],
    javascript: [
      { pattern: /(?:const|let|var)\s+[a-zA-Z_$]\w*\s*=/, weight: 5 },
      { pattern: /console\.(?:log|error|warn|info|table|dir)\s*\(/, weight: 8 },
      { pattern: /(?:\([^\)]*\)|[a-zA-Z_$]\w*)\s*=>/, weight: 7 },
      { pattern: /function\s+[a-zA-Z_$]\w*\s*\(.*?\)\s*\{/, weight: 5 },
      { pattern: /export\s+(?:default\s+)?(?:function|const|class|let)/, weight: 6 },
      { pattern: /require\s*\(['"][^'"]+['"]\)/, weight: 6 }
    ],
    typescript: [
      { pattern: /:\s*(?:string|number|boolean|any|void|never|unknown|object|string\[\]|number\[\])\b/, weight: 8 },
      { pattern: /interface\s+[A-Z]\w*\s*\{/, weight: 9 },
      { pattern: /type\s+[A-Z]\w*\s*=/, weight: 8 },
      { pattern: /as\s+(?:string|number|boolean|any|const)/, weight: 7 },
      { pattern: /enum\s+[A-Z]\w*\s*\{/, weight: 8 },
      { pattern: /<[A-Z]\w*>\s*\(/, weight: 5 }
    ],
    java: [
      { pattern: /public\s+static\s+void\s+main\s*\(\s*String/, weight: 10 },
      { pattern: /System\.(?:out|err)\.(?:print|println|printf)\s*\(/, weight: 9 },
      { pattern: /public\s+class\s+[A-Z]\w*/, weight: 7 },
      { pattern: /import\s+java\.\w+/, weight: 7 },
      { pattern: /new\s+(?:ArrayList|HashMap|HashSet|Scanner|StringBuilder|LinkedList)</, weight: 7 }
    ],
    cpp: [
      { pattern: /#include\s*<iostream>/, weight: 10 },
      { pattern: /#include\s*<(?:vector|string|algorithm|map|set|cmath|climits|queue|stack|utility)>/, weight: 8 },
      { pattern: /std::/, weight: 8 },
      { pattern: /(?:std::)?cout\s*<</, weight: 9 },
      { pattern: /(?:std::)?cin\s*>>/, weight: 9 },
      { pattern: /(?:std::)?vector\s*<\s*\w+\s*>/, weight: 7 }
    ],
    c: [
      { pattern: /#include\s*<stdio\.h>/, weight: 10 },
      { pattern: /#include\s*<stdlib\.h>/, weight: 7 },
      { pattern: /#include\s*<string\.h>/, weight: 7 },
      { pattern: /printf\s*\(/, weight: 6 },
      { pattern: /scanf\s*\(/, weight: 6 },
      { pattern: /int\s+main\s*\(\s*(?:void|int\s+argc)?\s*\)/, weight: 6 }
    ],
    go: [
      { pattern: /package\s+main\b/, weight: 10 },
      { pattern: /fmt\.(?:Println|Printf|Print|Sprintf)\s*\(/, weight: 9 },
      { pattern: /func\s+main\s*\(\s*\)/, weight: 8 },
      { pattern: /func\s+[a-zA-Z_]\w*\s*\(.*?\)/, weight: 6 },
      { pattern: /:=\s*/, weight: 4 }
    ],
    rust: [
      { pattern: /fn\s+main\s*\(\s*\)/, weight: 10 },
      { pattern: /let\s+mut\s+[a-zA-Z_]\w*/, weight: 9 },
      { pattern: /(?:println!|print!|format!|eprintln!)\s*\(/, weight: 9 },
      { pattern: /use\s+std::/, weight: 8 },
      { pattern: /impl\s+[A-Z]\w*/, weight: 7 },
      { pattern: /vec!\[/, weight: 8 }
    ],
    ruby: [
      { pattern: /\bputs\s+(?:["'a-zA-Z0-9_\$]|\()/, weight: 8 },
      { pattern: /def\s+[a-zA-Z_]\w*[\s\S]*?\bend\b/, weight: 8 },
      { pattern: /attr_accessor\s+/, weight: 9 },
      { pattern: /require_relative\s+/, weight: 8 },
      { pattern: /\.each\s+do\s*\|/, weight: 8 }
    ],
    php: [
      { pattern: /<\?php/, weight: 12 },
      { pattern: /\$[a-zA-Z_\x7f-\xff][a-zA-Z0-9_\x7f-\xff]*\s*=/, weight: 8 },
      { pattern: /echo\s+\$/, weight: 7 }
    ],
    csharp: [
      { pattern: /using\s+System(?:\.[a-zA-Z0-9_]+)?\s*;/, weight: 10 },
      { pattern: /Console\.(?:WriteLine|Write|ReadLine)\s*\(/, weight: 9 },
      { pattern: /namespace\s+[a-zA-Z0-9_.]+/, weight: 7 },
      { pattern: /static\s+void\s+Main\s*\(/, weight: 8 }
    ],
    kotlin: [
      { pattern: /fun\s+main\s*\(/, weight: 10 },
      { pattern: /(?:val|var)\s+[a-zA-Z_]\w*\s*(?::\s*\w+)?\s*=/, weight: 8 },
      { pattern: /listOf\s*\(|mutableListOf\s*\(/, weight: 8 },
      { pattern: /println\s*\(/, weight: 4 }
    ],
    sql: [
      { pattern: /\b(?:SELECT|INSERT\s+INTO|CREATE\s+TABLE|DROP\s+TABLE|UPDATE\s+\w+\s+SET|DELETE\s+FROM|ALTER\s+TABLE)\b/i, weight: 9 },
      { pattern: /\bFROM\s+[a-zA-Z_]\w*/i, weight: 6 },
      { pattern: /\bWHERE\s+[a-zA-Z_]\w*/i, weight: 6 },
      { pattern: /\bORDER\s+BY\b/i, weight: 7 }
    ],
    haskell: [
      { pattern: /main\s*::\s*IO\b/, weight: 10 },
      { pattern: /module\s+[A-Z]\w*\s+where\b/, weight: 10 },
      { pattern: /import\s+Data\./, weight: 8 },
      { pattern: /::\s*\[?\w+\]?\s*->/, weight: 8 }
    ],
    r: [
      { pattern: /<-\s*(?:c\(|data\.frame\(|read\.csv\(|\d+|"[^"]*"|[a-zA-Z_]\w*)/, weight: 9 },
      { pattern: /library\s*\([a-zA-Z_]\w*\)/, weight: 7 },
      { pattern: /data\.frame\s*\(/, weight: 7 }
    ],
    bash: [
      { pattern: /^#!\s*\/(?:usr\/)?bin\/(?:env\s+)?(?:bash|sh|zsh)/m, weight: 12 },
      { pattern: /\becho\s+["']/, weight: 6 },
      { pattern: /\bif\s+\[\s+.*?\s+\];\s*then\b/, weight: 8 }
    ]
  };

  const scores = {};
  for (const lang of Object.keys(rules)) {
    scores[lang] = 0;
  }

  for (const [lang, langRules] of Object.entries(rules)) {
    for (const rule of langRules) {
      if (rule.pattern.test(trimmed)) {
        scores[lang] += rule.weight;
      }
    }
  }

  // Handle TypeScript vs JavaScript distinction
  if (scores.typescript > 0) {
    scores.javascript = Math.max(0, scores.javascript - 2);
  }

  // Handle C++ vs C distinction (C++ includes or std:: takes precedence)
  if (scores.cpp > 0 && scores.c > 0) {
    if (/#include\s*<iostream>|std::|cout\s*<<|vector\s*</.test(trimmed)) {
      scores.c = 0;
    }
  }

  let bestLang = null;
  let maxScore = 0;

  for (const [lang, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      bestLang = lang;
    }
  }

  return maxScore > 0 ? bestLang : null;
}

export const DATA_STRUCTURE_TYPES = {
  ARRAY_1D: 'ARRAY_1D',
  MATRIX_2D: 'MATRIX_2D',
  LINKED_LIST: 'LINKED_LIST',
  BINARY_TREE: 'BINARY_TREE',
  GRAPH: 'GRAPH',
  CALL_STACK: 'CALL_STACK',
  VARIABLES: 'VARIABLES'
};

/**
 * Identify primary data structures and active pointers in the current step
 */
export function detectDataStructures(step) {
  if (!step) {
    return {
      primaryType: DATA_STRUCTURE_TYPES.ARRAY_1D,
      primaryData: [10, 20, 30, 40, 50],
      pointers: {},
      variables: {},
      callStack: []
    };
  }

  const variables = step.variables || {};
  const structures = [];
  const pointers = {};
  const scalarVars = {};

  // Common pointer variable name patterns
  const pointerNames = new Set([
    'i', 'j', 'k', 'l', 'r', 'm', 'p', 'q',
    'left', 'right', 'low', 'high', 'mid', 'middle',
    'start', 'end', 'curr', 'prev', 'next', 'pivot',
    'slow', 'fast', 'head', 'tail', 'top', 'bottom',
    'row', 'col', 'x', 'y', 'u', 'v', 'targetIndex', 'foundIndex'
  ]);

  // Scan variables
  for (const [key, value] of Object.entries(variables)) {
    if (value === null || value === undefined) {
      scalarVars[key] = value;
      continue;
    }

    // Check for Binary Tree
    if (isBinaryTree(value)) {
      structures.push({
        type: DATA_STRUCTURE_TYPES.BINARY_TREE,
        name: key,
        data: value
      });
      continue;
    }

    // Check for Linked List
    if (isLinkedList(value)) {
      structures.push({
        type: DATA_STRUCTURE_TYPES.LINKED_LIST,
        name: key,
        data: formatLinkedList(value)
      });
      continue;
    }

    // Check for 2D Array / Matrix
    if (is2DArray(value)) {
      structures.push({
        type: DATA_STRUCTURE_TYPES.MATRIX_2D,
        name: key,
        data: value
      });
      continue;
    }

    // Check for 1D Array
    if (Array.isArray(value)) {
      structures.push({
        type: DATA_STRUCTURE_TYPES.ARRAY_1D,
        name: key,
        data: value
      });
      continue;
    }

    // Check for pointer variables (integers typically <= array bounds or matching pointer names)
    if (typeof value === 'number' && (pointerNames.has(key.toLowerCase()) || key.length === 1)) {
      pointers[key] = value;
    } else {
      scalarVars[key] = value;
    }
  }

  // Determine primary visualizer type
  let primary = structures[0] || {
    type: DATA_STRUCTURE_TYPES.ARRAY_1D,
    name: 'data',
    data: [1, 2, 3, 4, 5]
  };

  return {
    primaryType: primary.type,
    primaryName: primary.name,
    primaryData: primary.data,
    allStructures: structures,
    pointers,
    variables: scalarVars,
    callStack: step.stack || [],
    highlights: step.highlights || {},
    actionType: step.type || 'STEP'
  };
}

/**
 * Check if an object looks like a Binary Tree node
 */
export function isBinaryTree(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  return ('val' in obj || 'value' in obj || 'key' in obj) &&
         ('left' in obj || 'right' in obj);
}

/**
 * Check if an object looks like a Linked List node
 */
export function isLinkedList(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  return ('val' in obj || 'value' in obj || 'data' in obj) &&
         ('next' in obj) && !('left' in obj);
}

/**
 * Converts linked list object to an array of nodes with references
 */
export function formatLinkedList(headNode, maxNodes = 25) {
  const nodes = [];
  let curr = headNode;
  const visited = new Set();

  while (curr && nodes.length < maxNodes) {
    if (visited.has(curr)) {
      // Loop detected
      nodes.push({ value: 'CYCLE', id: 'cycle', hasNext: false });
      break;
    }
    visited.add(curr);
    const val = curr.val !== undefined ? curr.val : (curr.value !== undefined ? curr.value : curr.data);
    nodes.push({
      value: val,
      id: curr._id || `node-${nodes.length}`,
      hasNext: Boolean(curr.next)
    });
    curr = curr.next;
  }
  return nodes;
}

/**
 * Check if value is a 2D Array
 */
export function is2DArray(val) {
  if (!Array.isArray(val) || val.length === 0) return false;
  return Array.isArray(val[0]);
}

