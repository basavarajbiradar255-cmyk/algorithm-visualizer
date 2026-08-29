/**
 * App.jsx
 * Main Application Layout:
 * - Header: "🧠 Code Visualizer" + subtitle "60+ languages · Judge0 · Gemini AI"
 * - ControlBar on top
 * - Grid lg:grid-cols-2: left = CodeEditor, right = VisualCanvas + StackPanel
 * - Below: ExplanationPanel then TracePanel
 * - Fully responsive, dark/light slate theme with sky-400 accents
 */

import React from 'react';
import ControlBar from './components/ControlBar.jsx';
import CodeEditor from './components/CodeEditor.jsx';
import VisualCanvas from './components/VisualCanvas.jsx';
import StackPanel from './components/StackPanel.jsx';
import ExplanationPanel from './components/ExplanationPanel.jsx';
import TracePanel from './components/TracePanel.jsx';
import { useVisualizer, ACTION_TYPES } from './context/VisualizerContext.jsx';
import { AlertCircle } from 'lucide-react';

export default function App() {
  const { state, dispatch } = useVisualizer();

  return (
    <div className={`min-h-screen transition-colors duration-200 p-3 sm:p-5 flex flex-col gap-4 font-sans selection:bg-sky-500 selection:text-white ${
      state.dark ? 'bg-slate-900 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2 bg-gradient-to-r from-sky-400 via-indigo-300 to-sky-200 bg-clip-text text-transparent">
            <span>🧠 Code Visualizer</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
            60+ languages · Judge0 · Gemini AI
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 font-mono">
            Interactive D3 Engine
          </span>
        </div>
      </header>

      {/* Error Alert Banner if any */}
      {state.error && (
        <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-700 flex items-center justify-between text-xs text-rose-200 animate-in slide-in-from-top">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="font-bold">Error:</span>
            <span className="font-mono">{state.error}</span>
          </div>
          <button
            onClick={() => dispatch({ type: ACTION_TYPES.SET_ERROR, payload: null })}
            className="text-rose-400 hover:text-white font-mono text-sm px-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* ControlBar on Top */}
      <ControlBar />

      {/* Grid lg:grid-cols-2: left = CodeEditor, right = VisualCanvas + StackPanel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column: CodeEditor */}
        <div className="w-full">
          <CodeEditor />
        </div>

        {/* Right Column: VisualCanvas + StackPanel */}
        <div className="w-full flex flex-col gap-4">
          <VisualCanvas />
          <StackPanel />
        </div>
      </div>

      {/* Below: ExplanationPanel then TracePanel */}
      <div className="flex flex-col gap-4">
        <ExplanationPanel />
        <TracePanel />
      </div>

      {/* Footer */}
      <footer className="text-center text-[11px] text-slate-500 dark:text-slate-400 py-3 border-t border-slate-200 dark:border-slate-700 font-mono">
        Code Visualizer · In-Browser AST Execution & Remote Judge0 Telemetry · Google Gemini 2.0 Flash
      </footer>
    </div>
  );
}
