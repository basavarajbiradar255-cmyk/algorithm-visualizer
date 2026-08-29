/**
 * VisualCanvas.jsx
 * Reads current step's locals, picks the most visualizable value:
 * - array of numbers → D3 bar chart (SVG, animated transitions, highlighted indices in yellow)
 * - array of arrays → HTML table with cell highlighting
 * - other → pretty-printed JSON
 * - Empty state message before first run
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { useVisualizer } from '../context/VisualizerContext.jsx';
import { Activity, Sparkles, Code2 } from 'lucide-react';

export default function VisualCanvas() {
  const { currentStep, state } = useVisualizer();
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [userSelectedVar, setUserSelectedVar] = useState(null);

  const locals = currentStep?.locals || currentStep?.variables || {};
  const activeIndices = currentStep?.indices || [];

  // Categorize variables into visualizable types
  const candidateVars = useMemo(() => {
    const candidates = [];
    for (const [key, val] of Object.entries(locals)) {
      if (val === null || val === undefined) continue;

      // 1. Array of Numbers
      if (Array.isArray(val) && val.length > 0 && val.every(x => typeof x === 'number' || (!isNaN(Number(x)) && x !== ''))) {
        candidates.push({
          name: key,
          type: '1D_ARRAY',
          data: val.map(Number),
          priority: 3
        });
      }
      // 2. Array of Arrays (2D Matrix / Grid)
      else if (Array.isArray(val) && val.length > 0 && Array.isArray(val[0])) {
        candidates.push({
          name: key,
          type: '2D_ARRAY',
          data: val,
          priority: 2
        });
      }
      // 3. Other Structures / Objects
      else if (typeof val === 'object') {
        candidates.push({
          name: key,
          type: 'OBJECT',
          data: val,
          priority: 1
        });
      }
    }

    candidates.sort((a, b) => b.priority - a.priority);
    return candidates;
  }, [locals]);

  // Pick the most visualizable candidate
  const activeCandidate = useMemo(() => {
    if (userSelectedVar) {
      const found = candidateVars.find(c => c.name === userSelectedVar);
      if (found) return found;
    }
    return candidateVars[0] || null;
  }, [candidateVars, userSelectedVar]);

  // Extract pointer variables (e.g. i, j, left, right, mid, low, high)
  const pointers = useMemo(() => {
    const ptrs = {};
    const pointerNames = new Set([
      'i', 'j', 'k', 'l', 'r', 'm', 'left', 'right', 'low', 'high',
      'mid', 'middle', 'start', 'end', 'curr', 'prev', 'next', 'pivot',
      'slow', 'fast', 'head', 'tail', 'row', 'col', 'x', 'y'
    ]);

    for (const [k, v] of Object.entries(locals)) {
      if (typeof v === 'number' && (pointerNames.has(k.toLowerCase()) || k.length === 1)) {
        ptrs[k] = v;
      }
    }
    return ptrs;
  }, [locals]);

  // D3 Bar Chart Rendering
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !activeCandidate || activeCandidate.type !== '1D_ARRAY') {
      return;
    }

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container.clientWidth || 500;
    const height = 280;

    svg.attr('viewBox', `0 0 ${width} ${height}`)
       .attr('width', '100%')
       .attr('height', '100%');

    // Clean previous elements
    svg.selectAll('*').remove();

    const data = activeCandidate.data;
    const n = data.length;
    const padding = 35;
    const availWidth = Math.max(200, width - padding * 2);
    const barWidth = Math.min(60, Math.max(24, (availWidth - (n - 1) * 10) / n));
    const spacing = 10;
    const totalArrayWidth = n * barWidth + (n - 1) * spacing;
    const startX = (width - totalArrayWidth) / 2;
    const baseY = height - 50;

    const maxVal = d3.max(data, d => Math.abs(d)) || 10;
    const heightScale = d3.scaleLinear().domain([0, maxVal]).range([20, height - 120]);

    const g = svg.append('g').attr('class', 'chart-group');

    // Render bars
    data.forEach((val, idx) => {
      const x = startX + idx * (barWidth + spacing);
      const barH = heightScale(Math.abs(val));
      const y = baseY - barH;

      // Check if this index is pointed to or highlighted
      const matchingPointers = Object.entries(pointers).filter(([_, ptrIdx]) => ptrIdx === idx).map(([pName]) => pName);
      const isHighlighted = activeIndices.includes(idx) || matchingPointers.length > 0 || currentStep?.highlights?.[idx];

      // Highlight in yellow (#eab308 / #facc15)
      const barFill = isHighlighted ? '#eab308' : '#38bdf8'; // Sky-400 default, Yellow highlighted
      const glowFilter = isHighlighted ? 'drop-shadow(0 0 10px rgba(234, 179, 8, 0.7))' : 'none';

      // Bar with animated transition
      g.append('rect')
        .attr('x', x)
        .attr('y', baseY)
        .attr('width', barWidth)
        .attr('height', 0)
        .attr('rx', 6)
        .attr('fill', barFill)
        .attr('stroke', isHighlighted ? '#fef08a' : (state.dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'))
        .attr('stroke-width', isHighlighted ? 2 : 1)
        .style('filter', glowFilter)
        .transition()
        .duration(250)
        .attr('y', y)
        .attr('height', barH);

      // Value label
      g.append('text')
        .attr('x', x + barWidth / 2)
        .attr('y', y - 6)
        .attr('text-anchor', 'middle')
        .attr('fill', isHighlighted ? '#eab308' : (state.dark ? '#f8fafc' : '#0f172a'))
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .attr('font-family', 'monospace')
        .text(val);

      // Index label
      g.append('text')
        .attr('x', x + barWidth / 2)
        .attr('y', baseY + 20)
        .attr('text-anchor', 'middle')
        .attr('fill', state.dark ? '#94a3b8' : '#64748b')
        .attr('font-size', '11px')
        .attr('font-family', 'monospace')
        .text(`[${idx}]`);

      // Pointer badge floating above
      if (matchingPointers.length > 0) {
        const badgeY = y - 26;
        const badgeG = g.append('g')
          .attr('transform', `translate(${x + barWidth / 2}, ${badgeY})`);

        badgeG.append('rect')
          .attr('x', -16)
          .attr('y', -12)
          .attr('width', 32)
          .attr('height', 18)
          .attr('rx', 4)
          .attr('fill', '#eab308')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.5);

        badgeG.append('text')
          .attr('x', 0)
          .attr('y', 0)
          .attr('dy', '0.3em')
          .attr('text-anchor', 'middle')
          .attr('fill', '#000000')
          .attr('font-size', '10px')
          .attr('font-weight', 'bold')
          .text(matchingPointers.join(','));
      }
    });

    // Base line
    g.append('line')
      .attr('x1', startX - 15)
      .attr('y1', baseY + 2)
      .attr('x2', startX + totalArrayWidth + 15)
      .attr('y2', baseY + 2)
      .attr('stroke', state.dark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)')
      .attr('stroke-dasharray', '3,3');
  }, [activeCandidate, currentStep?.index, activeIndices, pointers, state.dark]);

  // Empty state before first run
  if (!currentStep && (!state.snapshots || state.snapshots.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center h-[340px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center shadow-md transition-colors duration-200">
        <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center mb-4 shadow-lg shadow-sky-500/10">
          <Sparkles className="w-7 h-7 text-sky-500 dark:text-sky-400 animate-pulse" />
        </div>
        <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-1">Visual Canvas Ready</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
          Click <span className="text-sky-500 font-semibold">Run / Visualize</span> to start tracing variable mutations, animated D3 bar charts, and call stacks!
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-md min-h-[340px] transition-colors duration-200">
      {/* Canvas Header */}
      <div className="h-10 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Visualizer</span>
          {activeCandidate && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-500/20 font-bold">
              {activeCandidate.name} ({activeCandidate.type === '1D_ARRAY' ? 'Bar Chart' : activeCandidate.type === '2D_ARRAY' ? '2D Matrix' : 'Object'})
            </span>
          )}
        </div>

        {/* Variable Switcher */}
        {candidateVars.length > 1 && (
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            {candidateVars.map((c) => (
              <button
                key={c.name}
                onClick={() => setUserSelectedVar(c.name)}
                className={`text-[10px] font-mono px-2 py-0.5 rounded transition ${
                  activeCandidate?.name === c.name
                    ? 'bg-sky-500 text-white font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Canvas Body */}
      <div ref={containerRef} className="flex-1 p-4 flex flex-col justify-center items-center overflow-auto min-h-[280px] relative">
        {/* Render 1D Array as D3 Bar Chart */}
        {activeCandidate?.type === '1D_ARRAY' && (
          <div className="w-full flex justify-center items-center">
            <svg ref={svgRef} className="w-full h-[280px]" />
          </div>
        )}

        {/* Render 2D Array as HTML Table with Cell Highlighting */}
        {activeCandidate?.type === '2D_ARRAY' && (
          <div className="w-full overflow-auto flex justify-center py-2">
            <table className="border-collapse border border-slate-300 dark:border-slate-700 font-mono text-xs shadow-md">
              <thead>
                <tr>
                  <th className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-slate-500 text-[10px]">#</th>
                  {activeCandidate.data[0]?.map((_, colIdx) => (
                    <th key={`col-${colIdx}`} className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-sky-600 dark:text-sky-400 text-[10px]">
                      c:{colIdx}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeCandidate.data.map((row, rowIdx) => {
                  const isRowActive = pointers.r === rowIdx || pointers.row === rowIdx;
                  return (
                    <tr key={`row-${rowIdx}`}>
                      <td className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-sky-600 dark:text-sky-400 text-[10px] font-bold text-center">
                        r:{rowIdx}
                      </td>
                      {Array.isArray(row) ? row.map((cellVal, colIdx) => {
                        const isColActive = pointers.c === colIdx || pointers.col === colIdx;
                        const isCellHighlighted = isRowActive && isColActive;

                        return (
                          <td
                            key={`cell-${rowIdx}-${colIdx}`}
                            className={`border border-slate-300 dark:border-slate-700 px-3 py-2 text-center transition ${
                              isCellHighlighted
                                ? 'bg-yellow-500/30 text-yellow-800 dark:text-yellow-300 font-bold border-yellow-500/60 shadow-inner'
                                : 'bg-white dark:bg-slate-900/60 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {typeof cellVal === 'object' ? JSON.stringify(cellVal) : String(cellVal)}
                          </td>
                        );
                      }) : (
                        <td className="border border-slate-300 dark:border-slate-700 px-3 py-2 text-slate-800 dark:text-slate-200">{String(row)}</td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Render Other / No Array as Pretty-Printed JSON */}
        {(!activeCandidate || activeCandidate.type === 'OBJECT') && (
          <div className="w-full h-full flex flex-col justify-center items-center">
            {Object.keys(locals).length === 0 ? (
              <div className="text-slate-400 italic text-xs font-mono">No local variables defined at this step.</div>
            ) : (
              <div className="w-full max-w-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-inner">
                <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1 font-mono">
                  <Code2 className="w-3 h-3 text-sky-500" />
                  <span>Current Scope Variables (JSON)</span>
                </div>
                <pre className="font-mono text-xs text-sky-600 dark:text-sky-400 overflow-auto max-h-[220px] p-2 bg-white dark:bg-slate-950/60 rounded-lg border border-slate-200 dark:border-slate-800">
                  {JSON.stringify(locals, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Scope Chips Footer */}
      {Object.keys(locals).length > 0 && (
        <div className="h-8 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 px-3 flex items-center gap-2 overflow-x-auto text-[11px] font-mono">
          <span className="text-slate-500 text-[10px] shrink-0 font-semibold">Variables:</span>
          {Object.entries(locals).map(([k, v]) => (
            <span key={k} className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 shrink-0">
              <span className="text-sky-600 dark:text-sky-400 font-semibold">{k}:</span> {typeof v === 'object' ? JSON.stringify(v) : String(v)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
