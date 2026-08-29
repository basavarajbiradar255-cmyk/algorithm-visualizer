/**
 * ControlBar.jsx
 * Control bar with:
 * - Language dropdown ("✨ Auto-detect" + 60+ languages with emoji, name, and tier label)
 * - Detected language badge when auto mode
 * - Example-code dropdown that loads EXAMPLES into editor
 * - Run button (sky-500 primary), restart ↺ (slate-700 secondary), step back ⏮ (slate-700 secondary),
 *   play ▶ (green-500), pause ⏸ (yellow-500), step forward ⏭ (slate-700 secondary)
 * - Speed slider 1-8x, step counter "3/47", theme toggle ☀️/🌙
 */

import React from 'react';
import { useVisualizer, ACTION_TYPES } from '../context/VisualizerContext.jsx';
import { LANGUAGES } from '../data/languages.js';
import { EXAMPLES, ALGORITHM_EXAMPLES } from '../data/examples.js';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Gauge,
  ChevronDown
} from 'lucide-react';

export default function ControlBar() {
  const { state, dispatch, runCode } = useVisualizer();

  const totalSteps = state.snapshots?.length || state.steps?.length || 0;
  const currentIdx = state.stepIndex !== undefined ? state.stepIndex : (state.currentStepIndex || 0);
  const isPlaying = state.playing || state.isPlaying;
  const isRunning = state.running || state.isExecuting;
  const speed = state.speed || state.playbackSpeed || 3;

  // Language Change Handler
  const handleLanguageChange = (e) => {
    const val = e.target.value;
    if (val === 'auto') {
      dispatch({ type: ACTION_TYPES.SET_LANG, payload: 'auto' });
    } else {
      const selected = LANGUAGES.find((l) => String(l.id) === String(val) || l.key === val);
      if (selected) {
        dispatch({ type: ACTION_TYPES.SET_LANG, payload: selected });
      }
    }
  };

  // Example Change Handler
  const handleExampleChange = (e) => {
    const exampleId = e.target.value;
    const example = ALGORITHM_EXAMPLES.find((ex) => ex.id === exampleId);
    if (example) {
      dispatch({ type: ACTION_TYPES.LOAD_EXAMPLE, payload: example });
    } else if (EXAMPLES[exampleId]) {
      dispatch({
        type: ACTION_TYPES.SET_CODE,
        payload: EXAMPLES[exampleId].code
      });
    }
  };

  // Playback Handlers
  const handlePlayToggle = () => {
    dispatch({ type: isPlaying ? ACTION_TYPES.PAUSE : ACTION_TYPES.PLAY });
  };

  const handleRestart = () => {
    dispatch({ type: ACTION_TYPES.SEEK, payload: 0 });
    dispatch({ type: ACTION_TYPES.PAUSE });
  };

  const handleStepBack = () => {
    dispatch({ type: ACTION_TYPES.STEP, payload: -1 });
  };

  const handleStepForward = () => {
    dispatch({ type: ACTION_TYPES.STEP, payload: 1 });
  };

  const handleSpeedChange = (e) => {
    const spd = parseFloat(e.target.value);
    dispatch({ type: ACTION_TYPES.SPEED, payload: spd });
  };

  const handleThemeToggle = () => {
    dispatch({ type: ACTION_TYPES.TOGGLE_THEME });
  };

  // Format Tier label helper
  const getTierLabel = (tier) => {
    if (tier === 1) return 'Tier 1 (Settrace)';
    if (tier === 2) return 'Tier 2 (Browser)';
    return 'Tier 3 (Remote)';
  };

  const selectedLangValue = typeof state.language === 'object' ? state.language.id : state.language;

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-md space-y-3 transition-colors duration-200">
      {/* Top Row: Selectors & Status Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Language Selector */}
          <div className="relative">
            <select
              aria-label="Select Language"
              value={selectedLangValue}
              onChange={handleLanguageChange}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none appearance-none pr-8 cursor-pointer hover:border-slate-400 dark:hover:border-slate-600 transition"
            >
              <option value="auto">✨ Auto-detect</option>
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.emoji || l.icon || '💻'} {l.name} — [{getTierLabel(l.tier)}]
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Detected Language Badge (shown when in auto mode) */}
          {(state.language === 'auto' || !state.language || state.language?.id === 'auto') && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-mono font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Detected: <strong>{state.detectedLanguage || 'python'}</strong></span>
            </span>
          )}

          {/* Example Code Selector */}
          <div className="relative">
            <select
              aria-label="Select Example"
              value={state.selectedExample?.id || ''}
              onChange={handleExampleChange}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none appearance-none pr-8 cursor-pointer hover:border-slate-400 dark:hover:border-slate-600 transition"
            >
              <optgroup label="Algorithms">
                {ALGORITHM_EXAMPLES.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.category}: {ex.title} ({ex.difficulty})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Language Templates">
                {Object.entries(EXAMPLES).map(([key, ex]) => (
                  <option key={key} value={key}>
                    {ex.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Theme & Step Indicator */}
        <div className="flex items-center gap-2">
          {/* Step Counter */}
          <div className="px-3 py-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold text-sky-600 dark:text-sky-400">
            {totalSteps > 0 ? `${currentIdx + 1}/${totalSteps}` : '0/0'}
          </div>

          {/* Theme Toggle (slate-700 secondary) */}
          <button
            onClick={handleThemeToggle}
            title="Toggle Theme"
            className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 transition"
          >
            {state.dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-600" />}
          </button>
        </div>
      </div>

      {/* Bottom Row: Run Button, Playback Controls & Speed Slider */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
        {/* Run Button (sky-500 primary) */}
        <button
          id="btn-run"
          onClick={runCode}
          disabled={isRunning}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md transition ${
            isRunning
              ? 'bg-sky-400/60 cursor-not-allowed'
              : 'bg-sky-500 hover:bg-sky-400 active:bg-sky-600 shadow-sky-500/25 active:scale-95'
          }`}
        >
          {isRunning ? (
            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" />
          )}
          <span>{isRunning ? 'Running…' : 'Run / Visualize'}</span>
        </button>

        {/* Playback Buttons Group */}
        <div className="flex items-center gap-1.5">
          {/* Restart ↺ (slate-700 secondary) */}
          <button
            onClick={handleRestart}
            disabled={totalSteps === 0}
            title="Restart to start (↺)"
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 disabled:opacity-40 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Step Back ⏮ (slate-700 secondary) */}
          <button
            onClick={handleStepBack}
            disabled={totalSteps === 0 || currentIdx === 0}
            title="Step Back (⏮)"
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 disabled:opacity-40 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Play / Pause: green-500 play, yellow-500 pause */}
          <button
            onClick={handlePlayToggle}
            disabled={totalSteps === 0}
            title={isPlaying ? 'Pause (⏸)' : 'Play (▶)'}
            className={`px-4 py-2 rounded-xl text-xs font-bold shadow-md transition active:scale-95 flex items-center justify-center disabled:opacity-40 ${
              isPlaying
                ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-yellow-500/20'
                : 'bg-green-500 hover:bg-green-400 text-white shadow-green-500/20'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          {/* Step Forward ⏭ (slate-700 secondary) */}
          <button
            onClick={handleStepForward}
            disabled={totalSteps === 0 || currentIdx >= totalSteps - 1}
            title="Step Forward (⏭)"
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 disabled:opacity-40 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Slider 1-8x */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl">
          <Gauge className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
          <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 min-w-[32px]">{speed}x</span>
          <input
            type="range"
            min="1"
            max="8"
            step="0.5"
            value={speed}
            onChange={handleSpeedChange}
            className="w-24 h-1.5 bg-slate-300 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
        </div>
      </div>
    </div>
  );
}
