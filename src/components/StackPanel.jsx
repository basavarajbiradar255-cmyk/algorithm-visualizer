/**
 * StackPanel.jsx
 * Shows current function name and call stack info from snapshot.fn & snapshot.stack
 */

import React from 'react';
import { useVisualizer } from '../context/VisualizerContext.jsx';
import { Layers } from 'lucide-react';

export default function StackPanel() {
  const { currentStep } = useVisualizer();

  const fnName = currentStep?.fn || 'global';
  const stack = currentStep?.stack || [{ name: fnName, line: currentStep?.line || 1, variables: currentStep?.variables || {} }];

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-md flex flex-col min-h-[160px] transition-colors duration-200">
      {/* Header */}
      <div className="h-10 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Call Stack & Function Scope</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-500/20">
            Function: <strong className="text-slate-900 dark:text-white">{fnName}()</strong>
          </span>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
            Depth: {stack.length}
          </span>
        </div>
      </div>

      {/* Stack Frames List (Top of stack first) */}
      <div className="p-3 space-y-2 overflow-y-auto max-h-[180px]">
        {stack.length === 0 ? (
          <div className="text-slate-400 italic text-xs text-center py-4 font-mono">
            No active stack frames.
          </div>
        ) : (
          [...stack].reverse().map((frame, idx) => {
            const isTop = idx === 0;
            const frameIndex = stack.length - idx - 1;

            return (
              <div
                key={`frame-${frameIndex}`}
                className={`p-2.5 rounded-lg border transition flex items-center justify-between text-xs font-mono ${
                  isTop
                    ? 'bg-sky-500/10 border-sky-500/40 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold ${
                      isTop ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    #{frameIndex}
                  </span>
                  <span className="font-bold text-sky-600 dark:text-sky-300">
                    {frame.name || fnName}()
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    at line {frame.line || currentStep?.line || 1}
                  </span>
                </div>

                {isTop && (
                  <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-600 dark:text-sky-300 border border-sky-500/40">
                    Active Frame
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
