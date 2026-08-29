/**
 * CodeEditor.jsx
 * Monaco Editor component with dynamic language, vs-dark/light theme,
 * yellow execution line highlight (className "exec-line"),
 * and readOnly state during code execution.
 */

import React, { useRef, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { useVisualizer, ACTION_TYPES } from '../context/VisualizerContext.jsx';
import { Copy, RotateCcw, Check } from 'lucide-react';
import { byKey } from '../data/languages.js';

export default function CodeEditor() {
  const { state, currentStep, dispatch } = useVisualizer();
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);
  const [copied, setCopied] = useState(false);

  // Dynamic language mode resolution
  const activeLangKey = typeof state.language === 'object'
    ? (state.language.key || state.language.id)
    : (state.language === 'auto' ? (state.detectedLanguage || 'python') : state.language);

  const langObj = typeof state.language === 'object' ? state.language : byKey(activeLangKey);
  const activeMonacoLang = langObj?.monacoLang || langObj?.monaco || (state.detectedLanguage || 'python');
  const activeExt = langObj?.extension || (activeMonacoLang === 'javascript' ? '.js' : activeMonacoLang === 'typescript' ? '.ts' : '.py');
  const activeLangName = typeof state.language === 'object' ? state.language.name : `Auto (${state.detectedLanguage || 'Python'})`;

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    monaco.editor.setTheme(state.dark ? 'vs-dark' : 'light');

    // Handle gutter click for breakpoints
    editor.onMouseDown((e) => {
      if (e.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) {
        const line = e.target.position?.lineNumber;
        if (line) {
          dispatch({ type: ACTION_TYPES.TOGGLE_BREAKPOINT, payload: line });
        }
      }
    });
  };

  // Sync theme changes with Monaco
  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(state.dark ? 'vs-dark' : 'light');
    }
  }, [state.dark]);

  // Sync yellow highlight decoration (className "exec-line") on the current snapshot's line number
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;

    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const activeLine = currentStep?.line || null;

    const newDecorations = [];

    // Yellow execution line decoration
    if (activeLine && activeLine > 0) {
      newDecorations.push({
        range: new monaco.Range(activeLine, 1, activeLine, 1),
        options: {
          isWholeLine: true,
          className: 'exec-line',
          glyphMarginClassName: 'exec-line-glyph'
        }
      });

      // Smoothly reveal current executing line
      editor.revealLineInCenterIfOutsideViewport(activeLine);
    }

    // Breakpoints decoration
    (state.breakpoints || []).forEach((bpLine) => {
      newDecorations.push({
        range: new monaco.Range(bpLine, 1, bpLine, 1),
        options: {
          glyphMarginClassName: 'monaco-breakpoint-glyph'
        }
      });
    });

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
  }, [currentStep?.line, state.stepIndex, state.breakpoints]);

  const handleCopy = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(state.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleResetCode = () => {
    if (state.selectedExample && state.selectedExample.code && state.selectedExample.code[activeLangKey]) {
      dispatch({
        type: ACTION_TYPES.SET_CODE,
        payload: state.selectedExample.code[activeLangKey]
      });
    } else if (typeof state.language === 'object' && state.language.boilerplate) {
      dispatch({
        type: ACTION_TYPES.SET_CODE,
        payload: state.language.boilerplate
      });
    } else {
      dispatch({
        type: ACTION_TYPES.SET_CODE,
        payload: langObj?.boilerplate || state.code
      });
    }
  };

  const isExecuting = state.running || state.isExecuting;

  return (
    <div className="flex flex-col bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-md transition-colors duration-200">
      {/* Editor Header Toolbar */}
      <div className="h-10 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shadow-sm shadow-sky-500/50" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 font-mono">
            {state.selectedExample?.title || 'main'}{activeExt}
          </span>
          {currentStep?.line && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30">
              Line {currentStep.line}
            </span>
          )}
          {isExecuting && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-600 dark:text-sky-300 border border-sky-500/30 animate-pulse">
              Running (Read Only)
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
            title="Copy Code"
            className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 transition text-xs flex items-center gap-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleResetCode}
            disabled={isExecuting}
            title="Reset Code"
            className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 disabled:opacity-40 transition text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Monaco Editor Container - height 420px */}
      <div className="w-full relative" style={{ height: '420px' }}>
        <Editor
          height="420px"
          language={activeMonacoLang}
          value={state.code}
          theme={state.dark ? 'vs-dark' : 'light'}
          onChange={(val) => dispatch({ type: ACTION_TYPES.SET_CODE, payload: val || '' })}
          onMount={handleEditorDidMount}
          options={{
            readOnly: isExecuting,
            fontSize: 13.5,
            fontFamily: '"Fira Code", "JetBrains Mono", Consolas, monospace',
            fontLigatures: true,
            minimap: { enabled: false },
            lineNumbers: 'on',
            glyphMargin: true,
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            bracketPairColorization: { enabled: true },
            padding: { top: 10, bottom: 10 },
            tabSize: 2,
            renderLineHighlight: 'all',
            automaticLayout: true
          }}
        />
      </div>

      {/* Breakpoint Hint Footer */}
      <div className="h-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 px-3 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <span>Click gutter margin to toggle breakpoints</span>
          {state.breakpoints && state.breakpoints.length > 0 && (
            <span className="text-rose-500 dark:text-rose-400">
              ({state.breakpoints.length} active)
            </span>
          )}
        </div>
        <span className="font-medium text-slate-700 dark:text-slate-300">{activeLangName}</span>
      </div>
    </div>
  );
}
