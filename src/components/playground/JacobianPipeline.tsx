import React, { useMemo, useState } from 'react';
import { usePlayground } from '../../context/PlaygroundContext';
import {
  computeJacobianPerturbation,
  generateLayerHistory,
} from '../../data/widgetSimulationsData';
import { KatexMath } from '../textbook/KatexMath';
import { Cpu, Sliders, Play, RotateCcw, Activity, ArrowRight } from 'lucide-react';

export const JacobianPipeline: React.FC = () => {
  const { state, updateJacobianState, setSelectedLayer } = usePlayground();
  const { jacobian } = state;
  const [isSweeping, setIsSweeping] = useState(false);

  // Compute current perturbation state
  const currentPerturbation = useMemo(() => {
    return computeJacobianPerturbation(
      jacobian.layerIndex,
      jacobian.perturbationDirection,
      jacobian.magnitude,
      jacobian.targetToken
    );
  }, [jacobian.layerIndex, jacobian.perturbationDirection, jacobian.magnitude, jacobian.targetToken]);

  // Compute full layer history (L0 to L100)
  const historyData = useMemo(() => {
    return generateLayerHistory(
      jacobian.perturbationDirection,
      jacobian.magnitude,
      jacobian.targetToken
    );
  }, [jacobian.perturbationDirection, jacobian.magnitude, jacobian.targetToken]);

  const handleLayerChange = (layer: number) => {
    setSelectedLayer(layer);
  };

  const handleSimulateSweep = () => {
    if (isSweeping) return;
    setIsSweeping(true);
    let l = 0;
    const interval = setInterval(() => {
      setSelectedLayer(l);
      l += 4;
      if (l > 100) {
        clearInterval(interval);
        setIsSweeping(false);
      }
    }, 80);
  };

  const handleReset = () => {
    updateJacobianState({
      layerIndex: 45,
      perturbationDirection: 'verbalizable',
      magnitude: 2.5,
      targetToken: 'counting',
    });
    setSelectedLayer(45);
  };

  // SVG dimensions for history line plot
  const svgWidth = 600;
  const svgHeight = 160;
  const padding = 30;

  const pointsOriginal = historyData
    .map((p) => {
      const x = padding + (p.layer / 100) * (svgWidth - 2 * padding);
      const y = svgHeight - padding - (p.originalLogit / 12) * (svgHeight - 2 * padding);
      return `${x},${y}`;
    })
    .join(' ');

  const pointsPerturbed = historyData
    .map((p) => {
      const x = padding + (p.layer / 100) * (svgWidth - 2 * padding);
      const y = svgHeight - padding - (Math.max(0, p.perturbedLogit) / 12) * (svgHeight - 2 * padding);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Header Banner & Formula */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Cpu className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-bold text-slate-100">
                Widget 2: Jacobian Vector Projection Pipeline
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                First-Order Gradient Simulator
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Model downstream linear transformations <KatexMath math="J_\ell = \frac{\partial h_{\text{final}}}{\partial h_\ell}" inline /> when intermediate residual activations <KatexMath math="h_\ell" inline /> are perturbed by vector <KatexMath math="\delta h_\ell" inline />.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Pipeline</span>
          </button>
        </div>

        {/* KaTeX Math Formula Banner */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="text-slate-400 font-semibold mr-1">Jacobian Matrix:</span>
              <KatexMath math="J_\ell = \frac{\partial h_{\text{final}}}{\partial h_\ell}" inline />
            </div>
            <div>
              <span className="text-slate-400 font-semibold mr-1">Logit Shift:</span>
              <KatexMath math="\Delta \text{Logit}_t \approx W_U^{(t)} \cdot J_\ell \cdot (\alpha v_{\text{dir}})" inline />
            </div>
          </div>
          <div className="text-xs font-mono text-emerald-400 font-semibold">
            Gain Factor G(L{jacobian.layerIndex}) = {currentPerturbation.gain}x
          </div>
        </div>
      </div>

      {/* Main Interactive Controls & Diagram */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Panel (1 Col) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-bold text-slate-100">Perturbation Parameters</h4>
          </div>

          {/* Layer Index Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-300">
                Layer Index (<KatexMath math="\ell" inline />):
              </label>
              <span className="font-mono text-indigo-300 font-bold px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                L{jacobian.layerIndex}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={jacobian.layerIndex}
              onChange={(e) => handleLayerChange(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>L0 (Sensory)</span>
              <span>L38 (Workspace)</span>
              <span>L92</span>
              <span>L100 (Motor)</span>
            </div>
          </div>

          {/* Direction Vector Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Perturbation Direction Vector (<KatexMath math="v_{\text{dir}}" inline />):
            </label>
            <div className="space-y-2">
              {[
                {
                  id: 'verbalizable',
                  label: 'Verbalizable Subspace',
                  desc: 'Low-rank workspace vector (high excess kurtosis)',
                  color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
                },
                {
                  id: 'orthogonal',
                  label: 'Subspace Orthogonal',
                  desc: 'Orthogonal to active workspace subspace',
                  color: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
                },
                {
                  id: 'noise',
                  label: 'Isotropic Gaussian Noise',
                  desc: 'Diffuses across 100k vocabulary tokens',
                  color: 'text-rose-400 border-rose-500/40 bg-rose-500/10',
                },
              ].map((dir) => (
                <button
                  key={dir.id}
                  onClick={() =>
                    updateJacobianState({
                      perturbationDirection: dir.id as 'verbalizable' | 'orthogonal' | 'noise',
                    })
                  }
                  className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all ${
                    jacobian.perturbationDirection === dir.id
                      ? `${dir.color} ring-1 shadow-md`
                      : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{dir.label}</span>
                    {jacobian.perturbationDirection === dir.id && (
                      <span className="w-2 h-2 rounded-full bg-current"></span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-0.5">{dir.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Magnitude Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-300">
                Perturbation Magnitude ($\alpha$):
              </label>
              <span className="font-mono text-emerald-300 font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                {jacobian.magnitude.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min="0.0"
              max="5.0"
              step="0.1"
              value={jacobian.magnitude}
              onChange={(e) => updateJacobianState({ magnitude: parseFloat(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          {/* Target Concept Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Target Token Concept:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['counting', 'consciousness', 'hypothesis', 'ignition'].map((token) => (
                <button
                  key={token}
                  onClick={() => updateJacobianState({ targetToken: token })}
                  className={`py-1.5 px-2 text-xs font-mono rounded-lg border text-center transition-colors ${
                    jacobian.targetToken === token
                      ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  "{token}"
                </button>
              ))}
            </div>
          </div>

          {/* Simulate Sweep Button */}
          <button
            onClick={handleSimulateSweep}
            disabled={isSweeping}
            className={`w-full py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
              isSweeping
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
            }`}
          >
            <Play className={`w-4 h-4 ${isSweeping ? 'animate-spin' : ''}`} />
            <span>{isSweeping ? 'Sweeping Layers (L0 ➔ L100)...' : 'Simulate Layer Sweep (L0 ➔ L100)'}</span>
          </button>
        </div>

        {/* Results & Visual Pipeline (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Real-time Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Stat 1: Original Logit */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Base Logit</span>
              <span className="text-lg font-bold text-slate-300 font-mono">
                {currentPerturbation.originalLogit}
              </span>
            </div>

            {/* Stat 2: Perturbed Logit */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Perturbed Logit</span>
              <span className="text-lg font-extrabold text-emerald-400 font-mono">
                {currentPerturbation.perturbedLogit}
              </span>
            </div>

            {/* Stat 3: Delta Shift */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Logit Shift <KatexMath math="\Delta y" inline /></span>
              <span className={`text-lg font-extrabold font-mono ${currentPerturbation.deltaLogit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {currentPerturbation.deltaLogit >= 0 ? `+${currentPerturbation.deltaLogit}` : currentPerturbation.deltaLogit}
              </span>
            </div>

            {/* Stat 4: Cosine Similarity */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-center space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Cosine Sim <KatexMath math="\cos(\theta)" inline /></span>
              <span className="text-lg font-bold text-indigo-300 font-mono">
                {currentPerturbation.projectionCosineSim}
              </span>
            </div>
          </div>

          {/* Interactive Pipeline Schematic Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Transformation Pipeline Flow (Layer L{jacobian.layerIndex})
            </h4>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono">
              <div className="text-center p-2 rounded bg-slate-900 border border-slate-800 w-full sm:w-auto">
                <span className="text-[10px] text-slate-500 block font-sans">Residual State</span>
                <span className="text-indigo-300 font-bold">h_L{jacobian.layerIndex}</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-600 shrink-0 rotate-90 sm:rotate-0" />
              <div className="text-center p-2 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 w-full sm:w-auto">
                <span className="text-[10px] text-slate-400 block font-sans">Perturbation Vector</span>
                <span className="font-bold">+{jacobian.magnitude.toFixed(1)} v_{jacobian.perturbationDirection.slice(0, 4)}</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-600 shrink-0 rotate-90 sm:rotate-0" />
              <div className="text-center p-2 rounded bg-purple-500/10 border border-purple-500/30 text-purple-300 w-full sm:w-auto">
                <span className="text-[10px] text-slate-400 block font-sans">Jacobian Transformation</span>
                <span className="font-bold">J_L{jacobian.layerIndex} · δh</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-600 shrink-0 rotate-90 sm:rotate-0" />
              <div className="text-center p-2 rounded bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 w-full sm:w-auto">
                <span className="text-[10px] text-slate-400 block font-sans">Un-embedding</span>
                <span className="font-bold">W_U ➔ Logits</span>
              </div>
            </div>
          </div>

          {/* Layer History Response Line Plot SVG */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Downstream Logit Response Across Layers (L0 ➔ L100)
                </h4>
              </div>
              <div className="flex items-center gap-4 text-[10px]">
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-2.5 h-0.5 bg-slate-400"></span> Base Logit
                </span>
                <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <span className="w-2.5 h-0.5 bg-emerald-400"></span> Perturbed Logit
                </span>
              </div>
            </div>

            {/* SVG Plot */}
            <div className="relative overflow-hidden pt-2">
              <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto text-slate-600">
                {/* Grid Lines */}
                <line x1={padding} y1={svgHeight - padding} x2={svgWidth - padding} y2={svgHeight - padding} stroke="currentColor" strokeWidth="1" opacity="0.3" />
                <line x1={padding} y1={padding} x2={padding} y2={svgHeight - padding} stroke="currentColor" strokeWidth="1" opacity="0.3" />

                {/* Zone Boundary Dashed Lines */}
                <line x1={padding + (38 / 100) * (svgWidth - 2 * padding)} y1={padding} x2={padding + (38 / 100) * (svgWidth - 2 * padding)} y2={svgHeight - padding} stroke="#6366f1" strokeDasharray="3,3" opacity="0.6" />
                <line x1={padding + (92 / 100) * (svgWidth - 2 * padding)} y1={padding} x2={padding + (92 / 100) * (svgWidth - 2 * padding)} y2={svgHeight - padding} stroke="#10b981" strokeDasharray="3,3" opacity="0.6" />

                {/* Base Logit Line */}
                <polyline fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4,4" points={pointsOriginal} />

                {/* Perturbed Logit Line */}
                <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={pointsPerturbed} />

                {/* Active Layer Pointer Indicator */}
                {(() => {
                  const cx = padding + (jacobian.layerIndex / 100) * (svgWidth - 2 * padding);
                  const cy = svgHeight - padding - (Math.max(0, currentPerturbation.perturbedLogit) / 12) * (svgHeight - 2 * padding);
                  return (
                    <g>
                      <line x1={cx} y1={padding} x2={cx} y2={svgHeight - padding} stroke="#f59e0b" strokeWidth="1.5" opacity="0.8" />
                      <circle cx={cx} cy={cy} r="5" fill="#f59e0b" className="animate-pulse" />
                    </g>
                  );
                })()}
              </svg>

              <div className="flex justify-between text-[10px] text-slate-500 font-mono px-2 mt-1">
                <span>Sensory Zone (L0–37)</span>
                <span className="text-indigo-400 font-semibold">Workspace Peak Gain Zone (L38–92)</span>
                <span>Motor (L93–100)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
