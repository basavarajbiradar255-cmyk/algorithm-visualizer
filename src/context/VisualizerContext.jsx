/**
 * FEATURE 9: VisualizerContext.jsx
 * React Context with useReducer for Algorithm Visualization
 *
 * State:
 *   { code, language: 'auto', stdin: '', snapshots: [], stepIndex: 0, playing: false,
 *     speed: 3, running: false, result: null, dark: true }
 *
 * Actions:
 *   SET_CODE, SET_LANG, SET_STDIN, TOGGLE_THEME, RUN_START, RUN_DONE,
 *   PLAY, PAUSE, STEP (delta), SEEK (index), SPEED
 *
 * run() logic:
 *   - If language is 'auto', call detectLanguage(code); show detected language
 *   - If javascript/typescript → use jsEngine.runInBrowser locally (no API call)
 *   - Else → look up language id, apply injector wrapper if exists, call /api/execute,
 *     parse stdout with parseTrace, dispatch RUN_DONE
 *   - Auto-play useEffect: when playing, setTimeout STEP delta 1 at 400/speed ms
 *
 * Default code = Python bubble sort example.
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { LANGUAGES, LANGUAGE_OPTIONS, byKey, DEFAULT_LANGUAGE } from '../data/languages.js';
import { EXAMPLES, ALGORITHM_EXAMPLES, DEFAULT_EXAMPLE } from '../data/examples.js';
import { detectLanguage } from '../data/detect.js';
import { runInBrowser } from '../engine/jsEngine.js';
import { parseTrace } from '../engine/traceParser.js';
import { injectTraceInstrumentation } from '../services/injectors.js';
import { explainStep, explainAlgorithm, askAITutor } from '../services/api.js';

// Action Types
export const ACTION_TYPES = {
  SET_CODE: 'SET_CODE',
  SET_LANG: 'SET_LANG',
  SET_LANGUAGE: 'SET_LANGUAGE',
  SET_STDIN: 'SET_STDIN',
  TOGGLE_THEME: 'TOGGLE_THEME',
  RUN_START: 'RUN_START',
  RUN_DONE: 'RUN_DONE',
  PLAY: 'PLAY',
  PAUSE: 'PAUSE',
  STEP: 'STEP',
  SEEK: 'SEEK',
  SPEED: 'SPEED',

  // UI & Extended Actions
  LOAD_EXAMPLE: 'LOAD_EXAMPLE',
  SET_STEPS: 'SET_STEPS',
  SET_CURRENT_STEP: 'SET_CURRENT_STEP',
  STEP_FORWARD: 'STEP_FORWARD',
  STEP_BACKWARD: 'STEP_BACKWARD',
  JUMP_TO_START: 'JUMP_TO_START',
  JUMP_TO_END: 'JUMP_TO_END',
  SET_PLAYING: 'SET_PLAYING',
  SET_EXECUTING: 'SET_EXECUTING',
  SET_SPEED: 'SET_SPEED',
  TOGGLE_LOOP: 'TOGGLE_LOOP',
  TOGGLE_BREAKPOINT: 'TOGGLE_BREAKPOINT',
  SET_ACTIVE_TAB: 'SET_ACTIVE_TAB',
  SET_AI_EXPLANATION: 'SET_AI_EXPLANATION',
  SET_AI_LOADING: 'SET_AI_LOADING',
  ADD_CHAT_MESSAGE: 'ADD_CHAT_MESSAGE',
  SET_API_KEYS: 'SET_API_KEYS',
  SET_LAYOUT: 'SET_LAYOUT',
  SET_ERROR: 'SET_ERROR',
  RESET: 'RESET'
};

// Default Code: Python Bubble Sort Example
export const DEFAULT_CODE = `# Bubble Sort in Python
def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

numbers = [64, 34, 25, 12, 22, 11, 90]
sorted_arr = bubble_sort(numbers)
print(f"Sorted array: {sorted_arr}")
`;

// Initial State
export const initialState = {
  code: DEFAULT_CODE,
  language: 'auto', // 'auto' | language object | string key
  detectedLanguage: 'python',
  stdin: '',
  snapshots: [],
  steps: [], // alias for snapshots
  stepIndex: 0,
  currentStepIndex: 0, // alias for stepIndex
  playing: false,
  isPlaying: false, // alias for playing
  speed: 3,
  playbackSpeed: 3, // alias for speed
  running: false,
  isExecuting: false, // alias for running
  result: null,
  dark: true,
  theme: 'dark', // alias for dark ('dark' | 'light')
  loopPlayback: false,
  breakpoints: [],
  activeTab: 'canvas', // canvas | trace | stack | ai
  layout: 'split', // split | code | canvas
  selectedExample: ALGORITHM_EXAMPLES[0] || DEFAULT_EXAMPLE,
  aiExplanation: {
    text: '',
    complexity: null,
    source: null,
    loading: false
  },
  aiChatMessages: [
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am your AI Algorithm Tutor powered by Google Gemini 2.0 Flash. Click "Run / Visualize" to begin step-by-step trace and ask me questions about variables, complexity, or invariants!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ],
  customGeminiKey: '',
  customRapidApiKey: '',
  error: null
};

// Reducer Function
export function visualizerReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.SET_CODE:
      return {
        ...state,
        code: typeof action.payload === 'string' ? action.payload : String(action.payload || ''),
        error: null
      };

    case ACTION_TYPES.SET_LANG:
    case ACTION_TYPES.SET_LANGUAGE: {
      const newLang = action.payload;
      let newCode = state.code;

      if (newLang && newLang !== 'auto' && typeof newLang === 'object') {
        const langKey = newLang.key || newLang.id;
        if (state.selectedExample && state.selectedExample.code && state.selectedExample.code[langKey]) {
          newCode = state.selectedExample.code[langKey];
        } else if (EXAMPLES[newLang.key || newLang.monaco]?.code) {
          newCode = EXAMPLES[newLang.key || newLang.monaco].code;
        } else if (newLang.boilerplate) {
          newCode = newLang.boilerplate;
        }
      }

      return {
        ...state,
        language: newLang,
        code: newCode,
        snapshots: [],
        steps: [],
        stepIndex: 0,
        currentStepIndex: 0,
        playing: false,
        isPlaying: false,
        error: null
      };
    }

    case ACTION_TYPES.SET_STDIN:
      return {
        ...state,
        stdin: typeof action.payload === 'string' ? action.payload : String(action.payload || '')
      };

    case ACTION_TYPES.TOGGLE_THEME: {
      const isDark = !state.dark;
      const newTheme = isDark ? 'dark' : 'light';
      if (typeof document !== 'undefined') {
        if (isDark) {
          document.documentElement.classList.add('dark');
          document.documentElement.classList.remove('light');
        } else {
          document.documentElement.classList.remove('dark');
          document.documentElement.classList.add('light');
        }
      }
      return {
        ...state,
        dark: isDark,
        theme: newTheme
      };
    }

    case ACTION_TYPES.RUN_START:
    case ACTION_TYPES.SET_EXECUTING:
      return {
        ...state,
        running: true,
        isExecuting: true,
        playing: false,
        isPlaying: false,
        error: null
      };

    case ACTION_TYPES.RUN_DONE:
    case ACTION_TYPES.SET_STEPS: {
      const snapshots = Array.isArray(action.payload)
        ? action.payload
        : action.payload?.snapshots || action.payload?.steps || [];
      const result = action.payload?.result || action.payload || null;
      const detected = action.payload?.detectedLanguage || state.detectedLanguage;

      return {
        ...state,
        running: false,
        isExecuting: false,
        snapshots,
        steps: snapshots,
        stepIndex: 0,
        currentStepIndex: 0,
        playing: false,
        isPlaying: false,
        result,
        detectedLanguage: detected,
        error: null
      };
    }

    case ACTION_TYPES.PLAY:
      return {
        ...state,
        playing: true,
        isPlaying: true
      };

    case ACTION_TYPES.PAUSE:
      return {
        ...state,
        playing: false,
        isPlaying: false
      };

    case ACTION_TYPES.SET_PLAYING:
      return {
        ...state,
        playing: Boolean(action.payload),
        isPlaying: Boolean(action.payload)
      };

    case ACTION_TYPES.STEP: {
      const delta = typeof action.payload === 'number' ? action.payload : 1;
      const maxIdx = Math.max(0, state.snapshots.length - 1);
      const nextIdx = state.stepIndex + delta;

      if (nextIdx > maxIdx) {
        if (state.loopPlayback) {
          return {
            ...state,
            stepIndex: 0,
            currentStepIndex: 0,
            playing: true,
            isPlaying: true
          };
        }
        return {
          ...state,
          stepIndex: maxIdx,
          currentStepIndex: maxIdx,
          playing: false,
          isPlaying: false
        };
      }

      if (nextIdx < 0) {
        return {
          ...state,
          stepIndex: 0,
          currentStepIndex: 0
        };
      }

      return {
        ...state,
        stepIndex: nextIdx,
        currentStepIndex: nextIdx
      };
    }

    case ACTION_TYPES.SEEK:
    case ACTION_TYPES.SET_CURRENT_STEP: {
      const maxIdx = Math.max(0, state.snapshots.length - 1);
      const targetIdx = Math.max(0, Math.min(Number(action.payload) || 0, maxIdx));
      return {
        ...state,
        stepIndex: targetIdx,
        currentStepIndex: targetIdx
      };
    }

    case ACTION_TYPES.SPEED:
    case ACTION_TYPES.SET_SPEED: {
      const spd = Number(action.payload) || 3;
      return {
        ...state,
        speed: spd,
        playbackSpeed: spd
      };
    }

    case ACTION_TYPES.STEP_FORWARD: {
      const maxIdx = Math.max(0, state.snapshots.length - 1);
      const nextIdx = state.stepIndex + 1;
      if (nextIdx > maxIdx) {
        if (state.loopPlayback) {
          return {
            ...state,
            stepIndex: 0,
            currentStepIndex: 0,
            playing: true,
            isPlaying: true
          };
        }
        return {
          ...state,
          stepIndex: maxIdx,
          currentStepIndex: maxIdx,
          playing: false,
          isPlaying: false
        };
      }
      return {
        ...state,
        stepIndex: nextIdx,
        currentStepIndex: nextIdx
      };
    }

    case ACTION_TYPES.STEP_BACKWARD: {
      const prevIdx = Math.max(0, state.stepIndex - 1);
      return {
        ...state,
        stepIndex: prevIdx,
        currentStepIndex: prevIdx
      };
    }

    case ACTION_TYPES.JUMP_TO_START:
      return {
        ...state,
        stepIndex: 0,
        currentStepIndex: 0,
        playing: false,
        isPlaying: false
      };

    case ACTION_TYPES.JUMP_TO_END: {
      const maxIdx = Math.max(0, state.snapshots.length - 1);
      return {
        ...state,
        stepIndex: maxIdx,
        currentStepIndex: maxIdx,
        playing: false,
        isPlaying: false
      };
    }

    case ACTION_TYPES.LOAD_EXAMPLE: {
      const example = action.payload;
      const langKey = typeof state.language === 'object' ? (state.language.key || state.language.id) : state.language;
      const exampleCode =
        (langKey && example.code?.[langKey]) ||
        example.code?.python ||
        example.code?.javascript ||
        Object.values(example.code || {})[0] ||
        '';

      return {
        ...state,
        selectedExample: example,
        code: exampleCode,
        snapshots: [],
        steps: [],
        stepIndex: 0,
        currentStepIndex: 0,
        playing: false,
        isPlaying: false,
        error: null
      };
    }

    case ACTION_TYPES.TOGGLE_LOOP:
      return {
        ...state,
        loopPlayback: !state.loopPlayback
      };

    case ACTION_TYPES.TOGGLE_BREAKPOINT: {
      const line = action.payload;
      const exists = state.breakpoints.includes(line);
      return {
        ...state,
        breakpoints: exists ? state.breakpoints.filter((b) => b !== line) : [...state.breakpoints, line]
      };
    }

    case ACTION_TYPES.SET_ACTIVE_TAB:
      return {
        ...state,
        activeTab: action.payload
      };

    case ACTION_TYPES.SET_LAYOUT:
      return {
        ...state,
        layout: action.payload
      };

    case ACTION_TYPES.SET_AI_EXPLANATION:
      return {
        ...state,
        aiExplanation: {
          ...state.aiExplanation,
          ...action.payload,
          loading: false
        }
      };

    case ACTION_TYPES.SET_AI_LOADING:
      return {
        ...state,
        aiExplanation: {
          ...state.aiExplanation,
          loading: Boolean(action.payload)
        }
      };

    case ACTION_TYPES.ADD_CHAT_MESSAGE:
      return {
        ...state,
        aiChatMessages: [...state.aiChatMessages, action.payload]
      };

    case ACTION_TYPES.SET_API_KEYS:
      return {
        ...state,
        customGeminiKey: action.payload.geminiKey ?? state.customGeminiKey,
        customRapidApiKey: action.payload.rapidApiKey ?? state.customRapidApiKey
      };

    case ACTION_TYPES.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        running: false,
        isExecuting: false,
        playing: false,
        isPlaying: false
      };

    case ACTION_TYPES.RESET:
      return {
        ...initialState
      };

    default:
      return state;
  }
}

// Create Context
const VisualizerContext = createContext(null);

export function VisualizerProvider({ children }) {
  const [state, dispatch] = useReducer(visualizerReducer, initialState);
  const playTimerRef = useRef(null);

  // Sync theme with document HTML element
  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (state.dark) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      }
    }
  }, [state.dark]);

  // Main run() logic
  const runCode = useCallback(async () => {
    dispatch({ type: ACTION_TYPES.RUN_START });

    try {
      const code = state.code || '';
      let targetLang = state.language;
      let detectedKey = 'python';

      // 1. If language is 'auto', call detectLanguage(code); show detected language
      if (targetLang === 'auto' || !targetLang || targetLang?.id === 'auto' || targetLang?.key === 'auto') {
        detectedKey = detectLanguage(code) || 'python';
        targetLang = byKey(detectedKey);
      } else if (typeof targetLang === 'string') {
        targetLang = byKey(targetLang);
        detectedKey = targetLang.key || targetLang.monaco || 'python';
      } else {
        detectedKey = targetLang.key || targetLang.monaco || 'python';
      }

      // 2. If javascript/typescript → use jsEngine.runInBrowser locally (no API call)
      if (
        detectedKey === 'javascript' ||
        detectedKey === 'typescript' ||
        targetLang.id === 63 ||
        targetLang.id === 94 ||
        targetLang.key === 'javascript' ||
        targetLang.key === 'typescript'
      ) {
        const { snapshots, logs } = runInBrowser(code);
        dispatch({
          type: ACTION_TYPES.RUN_DONE,
          payload: {
            snapshots,
            steps: snapshots,
            logs,
            detectedLanguage: detectedKey,
            result: { stdout: logs.join('\n'), snapshots, logs }
          }
        });
        return;
      }

      // 3. Else → look up language id, apply injector wrapper if exists, call /api/execute, parse stdout with parseTrace, dispatch RUN_DONE
      const langId = targetLang.id || targetLang.judge0Id || 71;
      const instrumentedCode = injectTraceInstrumentation(code, langId);

      const headers = { 'Content-Type': 'application/json' };
      if (state.customRapidApiKey) {
        headers['x-rapidapi-key'] = state.customRapidApiKey;
      }

      const response = await fetch('/api/execute', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: instrumentedCode,
          language_id: langId,
          stdin: state.stdin
        })
      });

      if (!response.ok) {
        throw new Error(`Execution failed with HTTP status ${response.status}`);
      }

      const data = await response.json();
      const stdout = data.stdout || data.compileOutput || data.compile_output || data.stderr || '';

      // 4. Parse stdout with parseTrace
      let snapshots = parseTrace(stdout);

      // Fallback: If no TRACE markers found in stdout, generate line-by-line step snapshots
      if (snapshots.length === 0) {
        const codeLines = code.split('\n');
        snapshots = codeLines
          .map((line, idx) => ({
            id: idx,
            index: idx,
            kind: 'line',
            line: idx + 1,
            fn: 'main',
            locals: {},
            variables: {},
            indices: [],
            changedVars: {},
            lineContent: line.trim(),
            type: 'STEP',
            stack: [{ name: 'main', line: idx + 1, variables: {} }],
            highlights: {}
          }))
          .filter((s) => s.lineContent && !s.lineContent.startsWith('#') && !s.lineContent.startsWith('//'));
      }

      dispatch({
        type: ACTION_TYPES.RUN_DONE,
        payload: {
          snapshots,
          steps: snapshots,
          detectedLanguage: detectedKey,
          result: { stdout, ...data }
        }
      });
    } catch (err) {
      console.error('runCode execution error:', err);
      dispatch({ type: ACTION_TYPES.SET_ERROR, payload: err.message || 'Execution error' });
    }
  }, [state.code, state.language, state.stdin, state.customRapidApiKey]);

  // Initial code run on mount
  useEffect(() => {
    runCode();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-play useEffect: when playing, setTimeout STEP delta 1 at 400/speed ms
  useEffect(() => {
    if (state.playing && state.snapshots.length > 0) {
      const speedVal = typeof state.speed === 'number' && state.speed > 0 ? state.speed : 3;
      const delayMs = Math.max(25, Math.round(400 / speedVal));

      playTimerRef.current = setTimeout(() => {
        // Stop if reached the end and loopPlayback is disabled
        if (state.stepIndex >= state.snapshots.length - 1 && !state.loopPlayback) {
          dispatch({ type: ACTION_TYPES.PAUSE });
          return;
        }

        // Breakpoint inspection
        const nextSnapshot = state.snapshots[state.stepIndex + 1];
        if (nextSnapshot && state.breakpoints.includes(nextSnapshot.line)) {
          dispatch({ type: ACTION_TYPES.STEP, payload: 1 });
          dispatch({ type: ACTION_TYPES.PAUSE });
          return;
        }

        dispatch({ type: ACTION_TYPES.STEP, payload: 1 });
      }, delayMs);

      return () => {
        if (playTimerRef.current) clearTimeout(playTimerRef.current);
      };
    } else {
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    }
  }, [state.playing, state.stepIndex, state.speed, state.snapshots, state.breakpoints, state.loopPlayback]);

  // AI Tutor Actions
  const fetchStepExplanation = useCallback(async () => {
    if (state.snapshots.length === 0) return;
    const step = state.snapshots[state.stepIndex];
    dispatch({ type: ACTION_TYPES.SET_AI_LOADING, payload: true });

    try {
      const langKey = typeof state.language === 'object' ? state.language.key : state.language;
      const res = await explainStep({
        code: state.code,
        language: langKey || state.detectedLanguage || 'python',
        currentStep: step,
        customApiKey: state.customGeminiKey
      });

      dispatch({
        type: ACTION_TYPES.SET_AI_EXPLANATION,
        payload: {
          text: res.explanation || res.text || '',
          source: res.source || 'gemini-2.0-flash'
        }
      });
    } catch (e) {
      console.error('fetchStepExplanation error:', e);
      dispatch({ type: ACTION_TYPES.SET_AI_LOADING, payload: false });
    }
  }, [state.snapshots, state.stepIndex, state.code, state.language, state.detectedLanguage, state.customGeminiKey]);

  const sendAITutorQuestion = useCallback(async (question) => {
    if (!question.trim()) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    dispatch({ type: ACTION_TYPES.ADD_CHAT_MESSAGE, payload: userMsg });
    dispatch({ type: ACTION_TYPES.SET_AI_LOADING, payload: true });

    try {
      const step = state.snapshots[state.stepIndex] || {};
      const langKey = typeof state.language === 'object' ? state.language.key : state.language;
      const res = await askAITutor({
        code: state.code,
        language: langKey || state.detectedLanguage || 'python',
        currentStep: step,
        userQuestion: question,
        customApiKey: state.customGeminiKey
      });

      const tutorMsg = {
        id: `t-${Date.now()}`,
        role: 'assistant',
        text: res.explanation || res.text || 'I evaluated your question against the current execution state.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      dispatch({ type: ACTION_TYPES.ADD_CHAT_MESSAGE, payload: tutorMsg });
    } catch (e) {
      console.error('sendAITutorQuestion error:', e);
    } finally {
      dispatch({ type: ACTION_TYPES.SET_AI_LOADING, payload: false });
    }
  }, [state.code, state.language, state.detectedLanguage, state.snapshots, state.stepIndex, state.customGeminiKey]);

  // Current active step snapshot
  const currentStep = state.snapshots[state.stepIndex] || state.steps[state.currentStepIndex] || null;

  // Context value object
  const value = {
    state,
    currentStep,
    dispatch,
    run: runCode,
    runCode,
    fetchStepExplanation,
    sendAITutorQuestion
  };

  return (
    <VisualizerContext.Provider value={value}>
      {children}
    </VisualizerContext.Provider>
  );
}

// Custom hook to consume the VisualizerContext
export function useVisualizer() {
  const context = useContext(VisualizerContext);
  if (!context) {
    throw new Error('useVisualizer must be used within a VisualizerProvider');
  }
  return context;
}
