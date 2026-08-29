/**
 * TracePanel.jsx
 * Displays:
 * 1. Variables panel (current snapshot locals, monospace, blue/sky text)
 * 2. Console output panel (stdout excluding TRACE lines, stderr in red, status)
 */

import React from 'react';
import { useVisualizer } from '../context/VisualizerContext.jsx';
import { Terminal, Database, CheckCircle2, AlertCircle } from 'lucide-react';

export default function TracePanel() {
  const { state, currentStep } = useVisualizer();

  const locals = currentStep?.locals || currentStep?.variables || {};
  const changedVars = currentStep?.changedVars || {};

  // Clean console stdout by stripping TRACE: lines
  const rawStdout = state.result?.stdout || (currentStep?.output ? currentStep.output : '');
  const cleanStdout = rawStdout
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('TRACE:') && !line.trim().startsWith('__TRACE__:'))
    .join('\n')
    .trim();

  const stderr = state.result?.stderr || state.error || null;
  const statusDesc = state.result?.status?.description || (stderr ? 'Error' : 'Completed');
  const isSuccess = !stderr;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* 1. Variables Panel (monospace, blue/sky text) */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-md flex flex-col min-h-[260px] transition-colors duration-200">
        <div className="h-10 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Variables Panel</span>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-500/20">
            Step #{currentStep ? currentStep.index + 1 : 0}
          </span>
        </div>

        <div className="flex-1 p-3 overflow-y-auto font-mono text-xs text-sky-600 dark:text-sky-400 space-y-2">
          {Object.keys(locals).length === 0 ? (
            <div className="text-slate-400 italic text-center py-10">
              No variables in scope. Run code to inspect state.
            </div>
          ) : (
            <div className="space-y-1.5">
              {Object.entries(locals).map(([name, val]) => {
                const isChanged = name in changedVars;
                return (
                  <div
                    key={name}
                    className={`p-2 rounded-lg border transition ${
                      isChanged
                        ? 'bg-sky-500/10 border-sky-500/40 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-cyan-300">{name}:</span>
                      {isChanged && (
                        <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border border-yellow-500/40">
                          Changed
                        </span>
                      )}
                    </div>
                    <pre className="mt-1 text-sky-600 dark:text-sky-400 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                      {typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val)}
                    </pre>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 2. Console Output Panel (stdout excluding TRACE lines, stderr in red, status) */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-md flex flex-col min-h-[260px] transition-colors duration-200">
        <div className="h-10 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Console Output</span>
          </div>

          {/* Status Badge */}
          <div className="flex items-center gap-1.5">
            {isSuccess ? (
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                <span>{statusDesc}</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">
                <AlertCircle className="w-3 h-3 text-rose-500" />
                <span>{statusDesc}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 p-3 overflow-y-auto font-mono text-xs space-y-2 bg-slate-50 dark:bg-[#0a0f1d]">
          {/* Stdout Output */}
          {cleanStdout ? (
            <pre className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{cleanStdout}</pre>
          ) : (
            !stderr && (
              <div className="text-slate-400 italic text-center py-10">
                No standard console output.
              </div>
            )
          )}

          {/* Stderr Output (in red) */}
          {stderr && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 whitespace-pre-wrap font-mono text-xs">
              <div className="font-bold text-rose-700 dark:text-rose-300 mb-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Standard Error:</span>
              </div>
              {stderr}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
