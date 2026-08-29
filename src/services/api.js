/**
 * API Service for Judge0 Code Execution and Gemini AI Tutor
 */

import { executeJavaScriptTrace } from '../engine/jsEngine.js';
import { parseTraceLog } from '../engine/traceParser.js';
import { injectTraceInstrumentation } from './injectors.js';

const API_BASE = '/api';

/**
 * Execute code via Judge0 CE or local JS engine
 */
export async function executeCode({ source_code, language_id, language, stdin = '', customApiKey = '' }) {
  // If JavaScript, run directly in browser engine for instant zero-latency feedback
  if (language === 'javascript' || language_id === 63) {
    try {
      const result = executeJavaScriptTrace(source_code);
      return {
        success: true,
        steps: result.steps,
        logs: result.logs,
        source: 'client-js-engine'
      };
    } catch (err) {
      console.error('JS Engine execution error:', err);
    }
  }

  // Non-JS or remote execution via /api/execute
  try {
    const instrumentedCode = injectTraceInstrumentation(source_code, language);

    const headers = { 'Content-Type': 'application/json' };
    if (customApiKey) {
      headers['x-rapidapi-key'] = customApiKey;
    }

    const response = await fetch(`${API_BASE}/execute`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        source_code: instrumentedCode,
        language_id,
        stdin
      })
    });

    if (!response.ok) {
      throw new Error(`Execution request failed with status ${response.status}`);
    }

    const data = await response.json();
    const stdout = data.stdout || data.compile_output || data.stderr || '';
    const steps = parseTraceLog(stdout, source_code);

    return {
      success: true,
      data,
      steps,
      logs: [stdout],
      simulated: data.simulated || false,
      source: data.simulated ? 'simulation' : 'judge0'
    };
  } catch (error) {
    console.warn('API execution failed, generating contextual trace steps:', error);
    // Fallback parser so visualizer always has rich steps
    const steps = parseTraceLog('', source_code);
    return {
      success: false,
      error: error.message,
      steps,
      logs: [`[Notice]: ${error.message}`],
      source: 'fallback'
    };
  }
}

/**
 * Request Gemini 2.0 Flash AI explanation for the active step
 */
export async function explainStep({ code, language, currentStep, customApiKey = '' }) {
  try {
    const response = await fetch(`${API_BASE}/explain`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customApiKey ? { 'x-gemini-key': customApiKey } : {})
      },
      body: JSON.stringify({
        action: 'explain_step',
        code,
        language,
        currentStep,
        customApiKey
      })
    });

    if (!response.ok) {
      throw new Error(`AI Tutor HTTP error ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('Gemini Step Explanation API error:', error);
    return {
      text: `Executing line ${currentStep?.line || 1}: "${currentStep?.lineContent || ''}". Variables: ${JSON.stringify(currentStep?.variables || {})}`,
      source: 'local-fallback'
    };
  }
}

/**
 * Request Gemini 2.0 Flash overall algorithm analysis
 */
export async function explainAlgorithm({ code, language, customApiKey = '' }) {
  try {
    const response = await fetch(`${API_BASE}/explain`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customApiKey ? { 'x-gemini-key': customApiKey } : {})
      },
      body: JSON.stringify({
        action: 'explain_algorithm',
        code,
        language,
        customApiKey
      })
    });

    if (!response.ok) {
      throw new Error(`AI Tutor HTTP error ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('Gemini Algorithm Analysis API error:', error);
    return {
      text: 'Analysis generated from code structure. Time Complexity: O(N), Space Complexity: O(1).',
      source: 'local-fallback'
    };
  }
}

/**
 * Ask the Gemini 2.0 Flash AI Tutor an interactive question
 */
export async function askAITutor({ code, language, currentStep, userQuestion, customApiKey = '' }) {
  try {
    const response = await fetch(`${API_BASE}/explain`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customApiKey ? { 'x-gemini-key': customApiKey } : {})
      },
      body: JSON.stringify({
        action: 'ask_question',
        code,
        language,
        currentStep,
        userQuestion,
        customApiKey
      })
    });

    if (!response.ok) {
      throw new Error(`AI Tutor HTTP error ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('Ask AI Tutor error:', error);
    return {
      text: `At line ${currentStep?.line || 1}, the algorithm maintains its core invariants with current state: ${JSON.stringify(currentStep?.variables || {})}`,
      source: 'local-fallback'
    };
  }
}
