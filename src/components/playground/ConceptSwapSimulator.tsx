import React, { useMemo } from 'react';
import { usePlayground } from '../../context/PlaygroundContext';
import { ThoughtInjectionPreset } from '../../types/playground';
import {
  VECTOR_SWAP_PRESETS,
  THOUGHT_INJECTION_PRESETS,
  getSteeringEfficiency,
} from '../../data/widgetSimulationsData';
import { KatexMath } from '../textbook/KatexMath';
import { Zap, Sliders, ArrowRight, RotateCcw, Activity, Sparkles, AlertCircle } from 'lucide-react';

export const ConceptSwapSimulator: React.FC = () => {
  const { state, updateConceptSwapState, setSelectedLayer } = usePlayground();
  const { conceptSwap } = state;

  // Active vector swap preset (if in vector_swap mode)
  const activeSwapPreset = useMemo(() => {
    return (
      VECTOR_SWAP_PRESETS.find(
        (p) =>
          p.sourceConcept.toLowerCase() === conceptSwap.swapConfig.sourceConcept.toLowerCase() &&
          p.targetConcept.toLowerCase() === conceptSwap.swapConfig.targetConcept.toLowerCase()
      ) || VECTOR_SWAP_PRESETS[0]
    );
  }, [conceptSwap.swapConfig.sourceConcept, conceptSwap.swapConfig.targetConcept]);

  // Active thought injection preset (if in thought_injection mode)
  const activeThoughtPreset = THOUGHT_INJECTION_PRESETS[conceptSwap.injectionPreset] || THOUGHT_INJECTION_PRESETS.lightning;

  // Compute workspace steering efficiency for current layer
  const currentLayer = conceptSwap.swapConfig.injectionLayer;
  const steeringEfficiency = getSteeringEfficiency(currentLayer);

  // Compute dynamic completion text
  const currentModifiedCompletion = useMemo(() => {
    if (conceptSwap.activeTab === 'vector_swap') {
      const alpha = conceptSwap.swapConfig.swapAlpha;
      if (alpha < 0.35) return activeSwapPreset.modifiedCompletions.lowAlpha;
      if (alpha < 0.75) return activeSwapPreset.modifiedCompletions.midAlpha;
      return activeSwapPreset.modifiedCompletions.highAlpha;
    } else {
      if (currentLayer < 38) return activeThoughtPreset.modifiedCompletions.sensory;
      if (currentLayer <= 92) return activeThoughtPreset.modifiedCompletions.workspace;
      return activeThoughtPreset.modifiedCompletions.motor;
    }
  }, [conceptSwap.activeTab, conceptSwap.swapConfig.swapAlpha, currentLayer, activeSwapPreset, activeThoughtPreset]);

  // Logit deltas array
  const activeLogitDeltas = useMemo(() => {
    if (conceptSwap.activeTab === 'vector_swap') {
      const scale = conceptSwap.swapConfig.swapAlpha * (steeringEfficiency / 0.85);
      return activeSwapPreset.logitDeltas.map((d) => ({
        token: d.token,
        origLogit: d.origLogit,
        modLogit: Number((d.origLogit + d.delta * scale).toFixed(1)),
        delta: Number((d.delta * scale).toFixed(1)),
      }));
    } else {
      const scale = conceptSwap.injectionStrength * (steeringEfficiency / 0.85);
      return activeThoughtPreset.logitDeltas.map((d) => ({
        token: d.token,
        origLogit: d.origLogit,
        modLogit: Number((d.origLogit + d.delta * scale).toFixed(1)),
        delta: Number((d.delta * scale).toFixed(1)),
      }));
    }
  }, [conceptSwap.activeTab, conceptSwap.swapConfig.swapAlpha, conceptSwap.injectionStrength, steeringEfficiency, activeSwapPreset, activeThoughtPreset]);

  const handleLayerSliderChange = (layer: number) => {
    setSelectedLayer(layer);
    updateConceptSwapState({
      swapConfig: { ...conceptSwap.swapConfig, injectionLayer: layer },
      workspaceIgnitionLevel: steeringEfficiency,
    });
  };

  const handleReset = () => {
    updateConceptSwapState({
      activeTab: 'vector_swap',
      swapConfig: {
        sourceConcept: 'Soccer',
        targetConcept: 'Rugby',
        swapAlpha: 0.7,
        injectionLayer: 45,
      },
      injectionPreset: 'lightning',
      injectionStrength: 0.8,
      workspaceIgnitionLevel: 0.85,
    });
    setSelectedLayer(45);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & Formula */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Zap className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-bold text-slate-100">
                Widget 3: Concept Swap & Introspective Injection Simulator
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Vector Arithmetic & Subspace Steering
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Steer intermediate residual stream vectors <KatexMath math="h^{(\ell)}" inline /> to swap concept representations or inject introspective thought vectors into the Global Workspace.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Simulator</span>
          </button>
        </div>

        {/* KaTeX Math Callout */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="text-slate-400 font-semibold mr-1">Concept Swap:</span>
              <KatexMath math="h_{\text{mod}}^{(\ell)} = h^{(\ell)} - \alpha v_{\text{source}} + \alpha v_{\text{target}}" inline />
            </div>
            <div>
              <span className="text-slate-400 font-semibold mr-1">Thought Injection:</span>
              <KatexMath math="h_{\text{mod}}^{(\ell)} = h^{(\ell)} + \gamma v_{\text{thought}}" inline />
            </div>
          </div>
          <div className="text-xs font-mono text-amber-400 font-semibold">
            Efficiency E(L{currentLayer}) = {(steeringEfficiency * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Mode Tab Switcher */}
      <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
        <button
          onClick={() => updateConceptSwapState({ activeTab: 'vector_swap' })}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
            conceptSwap.activeTab === 'vector_swap'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>Vector Arithmetic Swap (A ➔ B)</span>
        </button>
        <button
          onClick={() => updateConceptSwapState({ activeTab: 'thought_injection' })}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
            conceptSwap.activeTab === 'thought_injection'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Introspective Thought Injection (+γ v_thought)</span>
        </button>
      </div>

      {/* Control Panel & Steering Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls (1 Col) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sliders className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-bold text-slate-100">
              {conceptSwap.activeTab === 'vector_swap' ? 'Vector Swap Controls' : 'Thought Injection Controls'}
            </h4>
          </div>

          {/* Mode 1: Vector Swap Presets */}
          {conceptSwap.activeTab === 'vector_swap' && (
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-300 block">
                Concept Pair Presets:
              </label>
              <div className="space-y-2">
                {VECTOR_SWAP_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() =>
                      updateConceptSwapState({
                        swapConfig: {
                          ...conceptSwap.swapConfig,
                          sourceConcept: preset.sourceConcept,
                          targetConcept: preset.targetConcept,
                        },
                      })
                    }
                    className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                      activeSwapPreset.id === preset.id
                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/40 ring-1 ring-amber-500/30'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span className="font-bold">{preset.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                ))}
              </div>

              {/* Swap Alpha Slider */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-semibold text-slate-300">
                    Steering Strength ($\alpha$):
                  </label>
                  <span className="font-mono text-amber-300 font-bold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                    {conceptSwap.swapConfig.swapAlpha.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={conceptSwap.swapConfig.swapAlpha}
                  onChange={(e) =>
                    updateConceptSwapState({
                      swapConfig: { ...conceptSwap.swapConfig, swapAlpha: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>
            </div>
          )}

          {/* Mode 2: Thought Injection Presets */}
          {conceptSwap.activeTab === 'thought_injection' && (
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-300 block">
                Thought Vector Concept:
              </label>
              <div className="space-y-2">
                {(Object.keys(THOUGHT_INJECTION_PRESETS) as ThoughtInjectionPreset[]).map((key) => {
                  const preset = THOUGHT_INJECTION_PRESETS[key];
                  return (
                    <button
                      key={key}
                      onClick={() => updateConceptSwapState({ injectionPreset: key })}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all ${
                        conceptSwap.injectionPreset === key
                          ? 'bg-purple-500/10 text-purple-300 border-purple-500/40 ring-1 ring-purple-500/30'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <span className="font-bold block">{preset.label}</span>
                      <span className="text-[10px] text-slate-500 mt-0.5 block">{preset.description}</span>
                    </button>
                  );
                })}
              </div>

              {/* Injection Strength Slider */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-semibold text-slate-300">
                    Injection Strength ($\gamma$):
                  </label>
                  <span className="font-mono text-purple-300 font-bold px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                    {conceptSwap.injectionStrength.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={conceptSwap.injectionStrength}
                  onChange={(e) => updateConceptSwapState({ injectionStrength: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
              </div>
            </div>
          )}

          {/* Common Slider: Injection Layer */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-300">
                Steering Injection Layer ($\ell$):
              </label>
              <span className="font-mono text-indigo-300 font-bold px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                L{currentLayer}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={currentLayer}
              onChange={(e) => handleLayerSliderChange(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />

            {/* Region Badge */}
            <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[11px] flex items-center justify-between">
              <span className="text-slate-400">Architectural Zone:</span>
              <span className={`font-bold font-mono ${
                currentLayer < 38
                  ? 'text-sky-400'
                  : currentLayer <= 92
                  ? 'text-indigo-400'
                  : 'text-emerald-400'
              }`}>
                {currentLayer < 38
                  ? 'Sensory L0–37 (Rapid Attenuation)'
                  : currentLayer <= 92
                  ? 'Workspace L38–92 (Optimal Steering)'
                  : 'Motor L93–100 (Syntactic Noise)'}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Text Diff & Logit Delta Bar Chart (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Workspace Ignition Level Gauge Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-amber-400" />
                Workspace Steering Efficiency ($E(\ell)$)
              </span>
              <span className="font-mono font-bold text-amber-400">
                {(steeringEfficiency * 100).toFixed(0)}%
              </span>
            </div>

            <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-400 transition-all duration-300"
                style={{ width: `${steeringEfficiency * 100}%` }}
              ></div>
            </div>

            {currentLayer >= 38 && currentLayer <= 92 ? (
              <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Optimal Global Workspace Subspace: Concept vectors steer clean semantic completions without noise.</span>
              </p>
            ) : (
              <p className="text-[11px] text-amber-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Non-Workspace Region: Vector steering suffers from rapid attenuation (Sensory) or output corruption (Motor).</span>
              </p>
            )}
          </div>

          {/* Text Completion Diff Box */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Before & After Completion Text Comparison
            </h4>

            {/* Base Prompt */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">Base Input Prompt</span>
              <p className="text-slate-300 font-mono italic">
                "{conceptSwap.activeTab === 'vector_swap' ? activeSwapPreset.basePrompt : activeThoughtPreset.basePrompt}"
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Original Completion */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="text-[10px] text-rose-400 font-bold uppercase block">Original Unsteered Text</span>
                <p className="text-slate-300 font-mono">
                  {conceptSwap.activeTab === 'vector_swap' ? activeSwapPreset.originalCompletion : activeThoughtPreset.originalCompletion}
                </p>
              </div>

              {/* Modified Completion */}
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
                <span className="text-[10px] text-amber-400 font-bold uppercase block">Modified Steered Text</span>
                <p className="text-amber-200 font-mono font-semibold">
                  {currentModifiedCompletion}
                </p>
              </div>
            </div>
          </div>

          {/* Logit Delta Distribution Panel */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Top Logit Shift Distribution ($\Delta z_k$)
            </h4>

            <div className="space-y-2">
              {activeLogitDeltas.map((item, idx) => {
                const isPositive = item.delta >= 0;
                const barWidth = Math.min(100, Math.abs(item.delta) * 12);

                return (
                  <div key={idx} className="flex items-center gap-3 text-xs font-mono">
                    <span className="w-24 text-slate-300 font-semibold truncate">
                      "{item.token}"
                    </span>

                    <div className="flex-1 flex items-center gap-2">
                      <div className="flex-1 h-3 bg-slate-950 rounded-full overflow-hidden flex items-center">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isPositive ? 'bg-amber-400' : 'bg-rose-500'
                          }`}
                          style={{ width: `${Math.max(4, barWidth)}%` }}
                        ></div>
                      </div>
                      <span className={`w-14 text-right font-bold ${isPositive ? 'text-amber-400' : 'text-rose-400'}`}>
                        {isPositive ? `+${item.delta}` : item.delta}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
