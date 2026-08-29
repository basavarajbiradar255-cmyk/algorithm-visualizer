/**
 * Code Injectors for Multi-Language Trace Instrumentation
 * Injects language-specific telemetry probes & helpers for Judge0 execution:
 * - 71 (Python): wraps with sys.settrace Python tracer
 * - 54 (C++): prepends template __viz() helper printing vector contents as TRACE lines
 * - 62 (Java): appends Viz class with static snap(int[]) printing TRACE lines
 * - 63 (JavaScript): prepends __viz() helper
 */

import { wrapPython } from '../engine/traceParser.js';

/**
 * C++ trace helper prepended to code
 */
function injectCpp(code) {
  const helper = `// --- Algorithm Visualizer C++ Telemetry Helper ---
#include <iostream>
#include <vector>
#include <string>

template <typename T>
void __viz(const std::vector<T>& vec, int line = 0, const std::string& name = "arr") {
    std::cout << "TRACE:{\\"e\\":\\"viz\\",\\"line\\":" << line << ",\\"name\\":\\"" << name << "\\",\\"data\\":[";
    for (size_t i = 0; i < vec.size(); ++i) {
        std::cout << vec[i] << (i + 1 < vec.size() ? "," : "");
    }
    std::cout << "]}" << std::endl;
}

template <typename T>
void __viz(const T& val, int line = 0, const std::string& name = "val") {
    std::cout << "TRACE:{\\"e\\":\\"viz\\",\\"line\\":" << line << ",\\"name\\":\\"" << name << "\\",\\"data\\":" << val << "}" << std::endl;
}
// --- End Telemetry Helper ---

`;
  return helper + code;
}

/**
 * Java trace helper appended to code
 */
function injectJava(code) {
  const helper = `

// --- Algorithm Visualizer Java Telemetry Helper ---
class Viz {
    public static void snap(int[] arr) {
        if (arr == null) {
            System.out.println("TRACE:{\\"e\\":\\"viz\\",\\"data\\":[]}");
            return;
        }
        StringBuilder sb = new StringBuilder("TRACE:{\\"e\\":\\"viz\\",\\"data\\":[");
        for (int i = 0; i < arr.length; i++) {
            sb.append(arr[i]).append(i + 1 < arr.length ? "," : "");
        }
        sb.append("]}");
        System.out.println(sb.toString());
    }

    public static void snap(int[] arr, int line) {
        if (arr == null) {
            System.out.println("TRACE:{\\"e\\":\\"viz\\",\\"line\\":" + line + ",\\"data\\":[]}");
            return;
        }
        StringBuilder sb = new StringBuilder("TRACE:{\\"e\\":\\"viz\\",\\"line\\":" + line + ",\\"data\\":[");
        for (int i = 0; i < arr.length; i++) {
            sb.append(arr[i]).append(i + 1 < arr.length ? "," : "");
        }
        sb.append("]}");
        System.out.println(sb.toString());
    }
}
// --- End Telemetry Helper ---
`;
  return code + helper;
}

/**
 * JavaScript trace helper prepended to code
 */
function injectJs(code) {
  const helper = `// --- Algorithm Visualizer JavaScript Telemetry Helper ---
function __viz(data, line = 0) {
  try {
    console.log("TRACE:" + JSON.stringify({ e: "viz", line, data }));
  } catch (e) {}
}
// --- End Telemetry Helper ---

`;
  return helper + code;
}

/**
 * INJECTORS mapping keyed by Judge0 language ID and language name
 */
export const INJECTORS = {
  71: (code) => wrapPython(code),
  54: (code) => injectCpp(code),
  62: (code) => injectJava(code),
  63: (code) => injectJs(code),
  94: (code) => injectJs(code),

  // String aliases for ease of lookup
  python: (code) => wrapPython(code),
  cpp: (code) => injectCpp(code),
  java: (code) => injectJava(code),
  javascript: (code) => injectJs(code),
  typescript: (code) => injectJs(code)
};

/**
 * Returns the injector function for the given language ID or null
 * @param {number|string} languageId - Judge0 language ID or language key
 * @returns {Function|null} - Injector function (code) => instrumentedCode or null
 */
export function getInjector(languageId) {
  if (languageId === undefined || languageId === null) {
    return null;
  }

  if (typeof languageId === 'number' && INJECTORS[languageId]) {
    return INJECTORS[languageId];
  }

  const strKey = String(languageId).toLowerCase().trim();
  if (INJECTORS[strKey]) {
    return INJECTORS[strKey];
  }

  const numKey = parseInt(strKey, 10);
  if (!isNaN(numKey) && INJECTORS[numKey]) {
    return INJECTORS[numKey];
  }

  return null;
}

/**
 * Helper to instrument code for execution
 * @param {string} code - Original source code
 * @param {number|string} languageId - Judge0 language ID or key
 * @returns {string} - Instrumented code ready for execution
 */
export function injectTraceInstrumentation(code, languageId) {
  const injector = getInjector(languageId);
  return injector ? injector(code) : code;
}


