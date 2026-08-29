/**
 * Navbar Component with Brand, Language/Example selectors, Run button, Theme toggle, and Settings modal
 */

import React, { useState } from 'react';
import { useVisualizer, ACTION_TYPES } from '../context/VisualizerContext.jsx';
import { SUPPORTED_LANGUAGES } from '../data/languages.js';
import { ALGORITHM_EXAMPLES } from '../data/examples.js';
import {
  Play,
  RotateCcw,
  Sun,
  Moon,
  Settings,
  Code,
  Eye,
  Columns,
  Sparkles,
  HelpCircle,
  Key,
  ExternalLink,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const { state, dispatch, runCode } = useVisualizer();
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState(state.customGeminiKey);
  const [rapidKeyInput, setRapidKeyInput] = useState(state.customRapidApiKey);

  const handleSaveKeys = (e) => {
    e.preventDefault();
    dispatch({
      type: ACTION_TYPES.SET_API_KEYS,
      payload: {
        geminiKey: geminiKeyInput.trim(),
        rapidApiKey: rapidKeyInput.trim()
      }
    });
    setShowSettings(false);
  };

  return (
    <>
      <header className="h-16 border-b border-slate-800 bg-[#0E131F]/90 backdrop-blur-md px-4 flex items-center justify-between z-30 sticky top-0">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Sparkles className="w-5 h-5 text-white animate-pulse-subtle" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">
                Code Visualizer
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                v1.0 Pro
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">
              Interactive D3.js Engine + Gemini 2.0 Flash AI Tutor
            </p>
          </div>
        </div>

        {/* Middle Selectors: Example & Language */}
        <div className="flex items-center gap-3">
          {/* Example Algorithm Dropdown */}
          <div className="relative">
            <select
              aria-label="Select Algorithm Example"
              className="bg-slate-900/90 text-slate-200 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none pr-8 cursor-pointer hover:border-slate-600 transition"
              value={state.selectedExample?.id || ''}
              onChange={(e) => {
                const ex = ALGORITHM_EXAMPLES.find(item => item.id === e.target.value);
                if (ex) dispatch({ type: ACTION_TYPES.LOAD_EXAMPLE, payload: ex });
              }}
            >
              {ALGORITHM_EXAMPLES.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.category}: {ex.title} ({ex.difficulty})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <select
              aria-label="Select Programming Language"
              className="bg-slate-900/90 text-slate-200 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none pr-8 cursor-pointer hover:border-slate-600 transition"
              value={typeof state.language === 'object' ? state.language.id : state.language}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'auto') {
                  dispatch({ type: ACTION_TYPES.SET_LANG, payload: 'auto' });
                } else {
                  const lang = SUPPORTED_LANGUAGES.find(l => String(l.id) === String(val) || l.key === val);
                  if (lang) dispatch({ type: ACTION_TYPES.SET_LANG, payload: lang });
                }
              }}
            >
              <option value="auto">✨ Auto Detect ({state.detectedLanguage || 'python'})</option>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.icon} {lang.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Run / Visualize Button */}
          <button
            id="btn-run-code"
            onClick={runCode}
            disabled={state.isExecuting}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold text-white shadow-md transition ${
              state.isExecuting
                ? 'bg-indigo-700/50 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-indigo-500/20 active:scale-95'
            }`}
          >
            {state.isExecuting ? (
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{state.isExecuting ? 'Running...' : 'Run / Visualize'}</span>
          </button>
        </div>

        {/* Right Tools: Layout, Theme, Settings, Help */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Layout buttons */}
          <div className="hidden lg:flex items-center bg-slate-900/80 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => dispatch({ type: ACTION_TYPES.SET_LAYOUT, payload: 'split' })}
              title="Split View"
              className={`p-1.5 rounded text-xs transition ${
                state.layout === 'split' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => dispatch({ type: ACTION_TYPES.SET_LAYOUT, payload: 'code' })}
              title="Code Focus"
              className={`p-1.5 rounded text-xs transition ${
                state.layout === 'code' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => dispatch({ type: ACTION_TYPES.SET_LAYOUT, payload: 'canvas' })}
              title="Visual Canvas Focus"
              className={`p-1.5 rounded text-xs transition ${
                state.layout === 'canvas' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => dispatch({ type: ACTION_TYPES.TOGGLE_THEME })}
            title="Toggle Light / Dark Mode"
            className="p-2 rounded-lg bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition"
          >
            {state.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          {/* Settings Modal Toggle */}
          <button
            onClick={() => setShowSettings(true)}
            title="API Key Settings (Gemini / Judge0)"
            className="p-2 rounded-lg bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition relative"
          >
            <Settings className="w-4 h-4" />
            {(state.customGeminiKey || state.customRapidApiKey) && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-1.5 right-1.5 ring-2 ring-slate-900" />
            )}
          </button>

          {/* Help Modal Toggle */}
          <button
            onClick={() => setShowHelp(true)}
            title="Help & Shortcuts"
            className="p-2 rounded-lg bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                  <Key className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-100 text-base">API Configurations</h3>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-white text-lg font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveKeys} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Google Gemini 2.0 Flash API Key (Free Tier)
                </label>
                <input
                  type="password"
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Enables live Gemini 2.0 Flash AI tutor explanations & interactive Q&A. (Leave empty for smart local tutor).
                </p>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  RapidAPI Judge0 CE Key (Optional for Python/C++/Java remote compiler)
                </label>
                <input
                  type="password"
                  value={rapidKeyInput}
                  onChange={(e) => setRapidKeyInput(e.target.value)}
                  placeholder="RapidAPI Key"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-xs"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  JavaScript runs 100% locally with 0-latency. Judge0 is used for compiling C++/Python/Java.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 font-medium shadow-md shadow-indigo-500/20 transition"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-100 text-base">How to Use Code Visualizer</h3>
              </div>
              <button
                onClick={() => setShowHelp(false)}
                className="text-slate-400 hover:text-white text-lg font-mono"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 mt-4 text-xs text-slate-300 leading-relaxed">
              <div>
                <h4 className="font-semibold text-indigo-400 mb-1">1. Choose or Write Code</h4>
                <p>Select any algorithm preset from the dropdown (Sorting, Searching, Two Pointers, Linked Lists, Trees, DP) or write your custom code in Monaco Editor.</p>
              </div>

              <div>
                <h4 className="font-semibold text-indigo-400 mb-1">2. Run / Step Through Timeline</h4>
                <p>Click <strong className="text-white">Run / Visualize</strong> to compile and generate trace frames. Use the bottom playback bar to Step Next, Step Back, or Play at adjustable speeds.</p>
              </div>

              <div>
                <h4 className="font-semibold text-indigo-400 mb-1">3. Observe Data Structures in D3</h4>
                <p>Watch arrays morph, pointers move, matrix DP tables populate, and linked lists / tree hierarchies animate step by step.</p>
              </div>

              <div>
                <h4 className="font-semibold text-indigo-400 mb-1">4. Ask the AI Tutor</h4>
                <p>Click the <strong className="text-white">AI Tutor</strong> tab to see step explanations, time complexity analysis, or chat directly with the Gemini 2.0 Flash tutor!</p>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800 mt-6">
              <button
                onClick={() => setShowHelp(false)}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 font-medium transition"
              >
                Got It!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
