import React, { useMemo } from 'react';
import { usePlayground } from '../../context/PlaygroundContext';
import { LayerRegion } from '../../types/playground';
import {
  generateCKAMatrix,
  computeIgnitionCurve,
} from '../../data/widgetSimulationsData';
import { KatexMath } from '../textbook/KatexMath';
import { Activity, Sliders, Layers, RotateCcw } from 'lucide-react';

export const LayerIgnitionCKA: React.FC = () => {
  const { state, updateLayerIgnitionState, setSelectedLayer } = usePlayground();
  const { layerIgnition } = state;

  // Generate 101x101 CKA Matrix
  const ckaMatrix = useMemo(() => {
    return generateCKAMatrix(100);
  }, []);

  // Compute Ignition Curve Points for active ambiguity alpha
  const ignitionPoints = useMemo(() => {
    return computeIgnitionCurve(layerIgnition.ambiguityAlpha);
  }, [layerIgnition.ambiguityAlpha]);

  // Sampled 26 layers for heatmap grid rendering: 0, 4, 8 ... 100
  const sampledLayers = useMemo(() => {
    const list: number[] = [];
    for (let l = 0; l <= 100; l += 4) {
      list.push(l);
    }
    if (!list.includes(100)) list.push(100);
    return list;
  }, []);

  const highlightedL = layerIgnition.highlightedLayer ?? 45;
  const comparisonL = layerIgnition.comparisonLayer ?? 80;
  const selectedCKA = ckaMatrix[highlightedL]?.[comparisonL] ?? 0.915;

  const handleCellClick = (l1: number, l2: number) => {
    updateLayerIgnitionState({ highlightedLayer: l1, comparisonLayer: l2 });
    setSelectedLayer(l1);
  };

  const handleReset = () => {
    updateLayerIgnitionState({
      selectedRegion: 'workspace',
      ambiguityAlpha: 0.65,
      highlightedLayer: 45,
      comparisonLayer: 80,
      showIgnitionThreshold: true,
    });
    setSelectedLayer(45);
  };

  // Helper CKA color mapping
  const getCKAColor = (score: number) => {
    if (score >= 0.90) return 'bg-indigo-500 text-white font-bold';
    if (score >= 0.80) return 'bg-indigo-700/80 text-indigo-100';
    if (score >= 0.60) return 'bg-purple-800/70 text-purple-200';
    if (score >= 0.40) return 'bg-slate-800 text-slate-300';
    return 'bg-slate-950 text-slate-500';
  };

  // SVG Plot Dimensions for Ignition Curve
  const svgW = 500;
  const svgH = 180;
  const pad = 35;

  const pointsIgnitionPath = ignitionPoints
    .map((p) => {
      const x = pad + (p.layer / 100) * (svgW - 2 * pad);
      const y = svgH - pad - p.ignitionProbability * (svgH - 2 * pad);
      return `${x},${y}`;
    })
    .join(' ');

  const pointsEntropyPath = ignitionPoints
    .map((p) => {
      const x = pad + (p.layer / 100) * (svgW - 2 * pad);
      const y = svgH - pad - (p.entropy / 5.0) * (svgH - 2 * pad);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Header Banner & KaTeX Formula */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Activity className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-bold text-slate-100">
                Widget 4: Layer Ignition & CKA Explorer
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                Centered Kernel Alignment & Phase Transitions
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Inspect inter-layer representations via 100x100 CKA similarity heatmaps and observe sharp $\alpha$-ignition phase transitions at Layer 38.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset View</span>
          </button>
        </div>

        {/* KaTeX Math Callout */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="text-slate-400 font-semibold mr-1">CKA Formula:</span>
              <KatexMath math="\text{CKA}(X_i, X_j) = \frac{\|X_j^T X_i\|_F^2}{\|X_i^T X_i\|_F \|X_j^T X_j\|_F}" inline />
            </div>
            <div>
              <span className="text-slate-400 font-semibold mr-1">Phase Transition:</span>
              <KatexMath math="P_{\text{ign}}(\ell, \alpha) = \frac{1}{1 + e^{-k(\alpha)(\ell - \ell_0)}}" inline />
            </div>
          </div>
          {layerIgnition.ambiguityAlpha >= 0.6 && (
            <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold font-mono text-[11px]">
              ⚡ Sharp Step Phase Transition @ L38
            </span>
          )}
        </div>
      </div>

      {/* Layer Taxonomy Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
            100-Layer Architectural Taxonomy
          </label>
          <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            {['all', 'sensory', 'workspace', 'motor'].map((reg) => (
              <button
                key={reg}
                onClick={() => updateLayerIgnitionState({ selectedRegion: reg as LayerRegion | 'all' })}
                className={`px-2.5 py-1 rounded font-medium capitalize transition-colors ${
                  layerIgnition.selectedRegion === reg
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {/* Taxonomy Visual Progress Bar */}
        <div className="grid grid-cols-12 gap-1.5 text-xs font-semibold text-center">
          <div className="col-span-4 p-2 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-300">
            <span>Sensory Zone (L0–L37)</span>
            <span className="block text-[10px] font-normal text-slate-400">38% • Block Diagonal CKA</span>
          </div>
          <div className="col-span-7 p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-300">
            <span>Global Workspace Domain (L38–L92)</span>
            <span className="block text-[10px] font-normal text-slate-400">55% • Broad CKA Plateau (~0.92)</span>
          </div>
          <div className="col-span-1 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 truncate">
            <span>Motor</span>
            <span className="block text-[10px] font-normal text-slate-400">8%</span>
          </div>
        </div>
      </div>

      {/* Main Grid: CKA Matrix (Left 2 Cols) & Ignition Curves (Right 1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CKA Matrix Heatmap (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h4 className="text-sm font-bold text-slate-200">
                100×100 CKA Similarity Heatmap ($L_i$ vs $L_j$)
              </h4>
            </div>
            <span className="text-xs font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
              L{highlightedL} vs L{comparisonL}: CKA = {selectedCKA}
            </span>
          </div>

          {/* Grid View */}
          <div className="overflow-x-auto pb-2">
            <div className="min-w-[480px] space-y-1">
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${sampledLayers.length}, minmax(0, 1fr))` }}>
                {sampledLayers.map((l1) =>
                  sampledLayers.map((l2) => {
                    const score = ckaMatrix[l1]?.[l2] ?? 0.5;
                    const isSelectedCell = highlightedL === l1 && comparisonL === l2;
                    return (
                      <button
                        key={`${l1}-${l2}`}
                        onClick={() => handleCellClick(l1, l2)}
                        title={`Layer ${l1} vs Layer ${l2}: CKA = ${score}`}
                        className={`h-4 text-[9px] font-mono rounded flex items-center justify-center transition-transform hover:scale-125 ${getCKAColor(
                          score
                        )} ${isSelectedCell ? 'ring-2 ring-amber-400 z-10 scale-110' : ''}`}
                      >
                        {score >= 0.85 ? '■' : ''}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-3">
            <span>Dark: Low Similarity (<KatexMath math="\text{CKA} < 0.4" inline />)</span>
            <span>Bright Indigo: High Workspace Plateau (<KatexMath math="\text{CKA} \ge 0.85" inline />)</span>
          </div>
        </div>

        {/* Ignition Curves & Controls (1 Col) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <h4 className="text-sm font-bold text-slate-100">Ignition & Entropy Dynamics</h4>
          </div>

          {/* Ambiguity Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-300">
                Prompt Ambiguity (<KatexMath math="\alpha" inline />):
              </label>
              <span className="font-mono text-indigo-300 font-bold px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                {layerIgnition.ambiguityAlpha.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.05"
              value={layerIgnition.ambiguityAlpha}
              onChange={(e) => updateLayerIgnitionState({ ambiguityAlpha: parseFloat(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0.0 (Unambiguous)</span>
              <span>1.0 (High Ambiguity)</span>
            </div>
          </div>

          {/* Ignition Curve SVG Plot */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">
                <KatexMath math="P_{\text{ignition}}(\ell)" inline /> &amp; Representation Entropy <KatexMath math="H(\ell)" inline />
              </span>
            </div>

            <div className="relative overflow-hidden bg-slate-950 p-2 rounded-xl border border-slate-800">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto">
                {/* Dashed Threshold Line at P = 0.5 */}
                {layerIgnition.showIgnitionThreshold && (
                  <line
                    x1={pad}
                    y1={svgH - pad - 0.5 * (svgH - 2 * pad)}
                    x2={svgW - pad}
                    y2={svgH - pad - 0.5 * (svgH - 2 * pad)}
                    stroke="#f59e0b"
                    strokeDasharray="4,4"
                    strokeWidth="1"
                    opacity="0.7"
                  />
                )}

                {/* Layer 38 Phase Boundary Line */}
                <line
                  x1={pad + (38 / 100) * (svgW - 2 * pad)}
                  y1={pad}
                  x2={pad + (38 / 100) * (svgW - 2 * pad)}
                  y2={svgH - pad}
                  stroke="#6366f1"
                  strokeDasharray="3,3"
                  strokeWidth="1.5"
                  opacity="0.8"
                />

                {/* Entropy Collapse Curve (Rose) */}
                <polyline fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3,3" points={pointsEntropyPath} />

                {/* Ignition Curve (Emerald) */}
                <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={pointsIgnitionPath} />
              </svg>

              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                <span className="text-rose-400 flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-rose-400"></span> Entropy H(L)
                </span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-2 h-0.5 bg-emerald-400"></span> Ignition P(L)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
