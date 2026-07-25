import React, { useMemo } from 'react';
import { usePlayground } from '../../context/PlaygroundContext';
import { PresetTrajectory, LogitRankCell } from '../../types/playground';
import {
  J_LENS_PRESETS,
  generateJLensMatrix,
  getLogRankColor,
  getProbabilityColor,
} from '../../data/widgetSimulationsData';
import { KatexMath } from '../textbook/KatexMath';
import { Grid, Eye, Pin, RotateCcw, Info, Check, Zap } from 'lucide-react';

export const JLensSliceExplorer: React.FC = () => {
  const { state, updateJLensState, setSelectedLayer } = usePlayground();
  const { jLens } = state;

  // Selected preset metadata
  const currentPresetMeta = J_LENS_PRESETS[jLens.selectedPreset] || J_LENS_PRESETS.counting;

  // Generate 2D Matrix: [16 positions][101 layers]
  const fullMatrix = useMemo(() => {
    return generateJLensMatrix(jLens.selectedPreset);
  }, [jLens.selectedPreset]);

  // Sampled layers for clean grid rendering (26 sampled points: 0, 4, 8 ... 100)
  const sampledLayers = useMemo(() => {
    const layers: number[] = [];
    for (let l = 0; l <= 100; l += 4) {
      layers.push(l);
    }
    if (!layers.includes(100)) layers.push(100);
    return layers;
  }, []);

  const handleCellHover = (cell: LogitRankCell | null) => {
    updateJLensState({ hoveredCell: cell });
    if (cell) {
      setSelectedLayer(cell.layer);
    }
  };

  const handleCellClick = (position: number, layer: number) => {
    const existingIndex = jLens.pinnedCoordinates.findIndex(
      (c) => c.position === position && c.layer === layer
    );
    let newPinned = [...jLens.pinnedCoordinates];
    if (existingIndex >= 0) {
      newPinned.splice(existingIndex, 1);
    } else {
      if (newPinned.length >= 5) newPinned.shift(); // keep max 5
      newPinned.push({ position, layer });
    }
    updateJLensState({ pinnedCoordinates: newPinned, selectedPosition: position });
  };

  const handleReset = () => {
    updateJLensState({
      selectedPreset: 'counting',
      selectedLayer: 45,
      selectedPosition: 12,
      hoveredCell: null,
      pinnedCoordinates: [
        { position: 5, layer: 20 },
        { position: 12, layer: 45 },
        { position: 15, layer: 80 },
      ],
      colorScale: 'log_rank',
    });
    setSelectedLayer(45);
  };

  // Currently active inspection cell
  const activeCell: LogitRankCell = jLens.hoveredCell || (
    fullMatrix[jLens.selectedPosition]?.[jLens.selectedLayer] || {
      position: jLens.selectedPosition,
      layer: jLens.selectedLayer,
      rank: 1,
      targetToken: currentPresetMeta.targetToken,
      topTokens: [
        { token: currentPresetMeta.targetToken, prob: 0.94 },
        { token: 'next', prob: 0.03 },
        { token: 'end', prob: 0.02 },
      ],
    }
  );

  return (
    <div className="space-y-6">
      {/* Widget Title & KaTeX Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Grid className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-bold text-slate-100">
                Widget 1: J-Lens Slice Explorer
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                Position × Layer Matrix
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Inspect intermediate vocabulary logit rank trajectories across 101 layers ($L0\dots L100$) and token positions ($P0\dots P15$).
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
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Un-embedding Lens Formula:</span>
            <KatexMath math="\text{lens}(h_\ell) = \text{softmax}\left(W_U \cdot \text{LayerNorm}(h_\ell)\right)" inline />
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-sky-400">
              <span className="w-2 h-2 rounded-full bg-sky-400"></span> Sensory (L0–37)
            </span>
            <span className="flex items-center gap-1 text-indigo-400">
              <span className="w-2 h-2 rounded-full bg-indigo-400"></span> Workspace (L38–92)
            </span>
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Motor (L93–100)
            </span>
          </div>
        </div>
      </div>

      {/* Preset Toolbar & Display Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Preset Selector */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
            Select Preset Prompt Trajectory
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(Object.keys(J_LENS_PRESETS) as PresetTrajectory[]).map((key) => {
              const meta = J_LENS_PRESETS[key];
              const isSelected = jLens.selectedPreset === key;
              return (
                <button
                  key={key}
                  onClick={() => updateJLensState({ selectedPreset: key, hoveredCell: null })}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-all flex flex-col justify-between gap-1 ${
                    isSelected
                      ? 'bg-indigo-600/20 text-indigo-200 border-indigo-500 shadow-md ring-1 ring-indigo-500/50'
                      : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold capitalize">{key}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </div>
                  <span className="text-[10px] text-slate-500 truncate">
                    Target: "{meta.targetToken}" @ L{meta.ignitionLayer}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
            <Info className="w-3.5 h-3.5 inline mr-1 text-indigo-400" />
            {currentPresetMeta.description}
          </p>
        </div>

        {/* Color Scale Modality Selector */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
              Color Scale Modality
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-lg border border-slate-800">
              <button
                onClick={() => updateJLensState({ colorScale: 'log_rank' })}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                  jLens.colorScale === 'log_rank'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Log Rank
              </button>
              <button
                onClick={() => updateJLensState({ colorScale: 'probability' })}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                  jLens.colorScale === 'probability'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Linear Probability
              </button>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center justify-between">
              <span>Color Legend:</span>
              <span className="font-semibold text-slate-300">
                {jLens.colorScale === 'log_rank' ? 'Rank 1 (Yellow) ➔ Rank 500+ (Dark)' : 'Prob 1.0 (Gold) ➔ Prob 0.0 (Violet)'}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-600 via-indigo-800 to-slate-950"></div>
          </div>
        </div>
      </div>

      {/* Main Heatmap Matrix & Inspector Card Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Heatmap Matrix (3 Cols) */}
        <div className="lg:col-span-3 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-400" />
              <h4 className="text-sm font-bold text-slate-200">
                2D Heatmap Matrix (16 Positions × Sampled Layers)
              </h4>
            </div>
            <span className="text-xs text-slate-400">
              Hover cell for Inspector • Click cell to Pin Trajectory
            </span>
          </div>

          {/* Heatmap Grid */}
          <div className="overflow-x-auto pb-2">
            <div className="min-w-[640px] space-y-1">
              {/* Layer Header Row */}
              <div className="flex items-center text-[10px] text-slate-400 border-b border-slate-800/80 pb-1 font-mono">
                <div className="w-24 shrink-0 font-sans text-xs text-slate-400 font-semibold">
                  Pos & Token
                </div>
                <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${sampledLayers.length}, minmax(0, 1fr))` }}>
                  {sampledLayers.map((l) => (
                    <div key={l} className="text-center font-medium">
                      L{l}
                    </div>
                  ))}
                </div>
              </div>

              {/* Rows per Token Position */}
              {fullMatrix.map((posCells, p) => {
                const token = currentPresetMeta.tokens[p] || `P${p}`;
                const isTarget = p === currentPresetMeta.targetPosition;

                return (
                  <div
                    key={p}
                    className={`flex items-center gap-1 rounded-lg p-1 transition-colors ${
                      isTarget ? 'bg-indigo-500/10 border border-indigo-500/20' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    {/* Token Info Label */}
                    <div className="w-24 shrink-0 flex items-center gap-1.5 text-xs font-mono text-slate-300">
                      <span className="w-4 text-[10px] text-slate-500">P{p}</span>
                      <span className={`truncate font-semibold ${isTarget ? 'text-indigo-300' : 'text-slate-300'}`}>
                        "{token}"
                      </span>
                    </div>

                    {/* Cells Grid */}
                    <div className="flex-1 grid gap-1" style={{ gridTemplateColumns: `repeat(${sampledLayers.length}, minmax(0, 1fr))` }}>
                      {sampledLayers.map((l) => {
                        const cell = posCells[l];
                        if (!cell) return null;

                        const isHovered = activeCell.position === p && activeCell.layer === l;
                        const isPinned = jLens.pinnedCoordinates.some(
                          (c) => c.position === p && c.layer === l
                        );

                        const colorClass =
                          jLens.colorScale === 'log_rank'
                            ? getLogRankColor(cell.rank)
                            : getProbabilityColor(cell.topTokens[0]?.prob || 0.01);

                        return (
                          <button
                            key={l}
                            onMouseEnter={() => handleCellHover(cell)}
                            onClick={() => handleCellClick(p, l)}
                            title={`P${p} L${l}: Rank ${cell.rank}`}
                            className={`h-7 rounded text-[10px] flex items-center justify-center transition-transform hover:scale-110 relative ${colorClass} ${
                              isHovered ? 'ring-2 ring-white z-10 scale-105 shadow-lg' : ''
                            } ${isPinned ? 'ring-2 ring-amber-400 z-10' : ''}`}
                          >
                            <span>{cell.rank === 1 ? '1' : cell.rank < 100 ? cell.rank : '99+'}</span>
                            {isPinned && (
                              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 ring-1 ring-slate-950"></span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Inspector Card (1 Col) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                <Pin className="w-4 h-4 text-indigo-400" />
                <span>Cell Inspector</span>
              </h4>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                P{activeCell.position} / Layer {activeCell.layer}
              </span>
            </div>

            {/* Target Token & Current Rank */}
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-semibold">Position Token</span>
                  <span className="text-sm font-bold text-indigo-300">"{currentPresetMeta.tokens[activeCell.position]}"</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block uppercase font-semibold">Logit Rank</span>
                  <span className="text-base font-extrabold text-emerald-400">
                    Rank #{activeCell.rank}
                  </span>
                </div>
              </div>

              {/* Zone Tag */}
              <div className="text-xs flex items-center justify-between p-2 rounded-lg bg-slate-800/60 border border-slate-700/60">
                <span className="text-slate-400">Architectural Zone:</span>
                <span className="font-semibold text-slate-200">
                  {activeCell.layer < 38
                    ? 'Sensory L0–37'
                    : activeCell.layer <= 92
                    ? 'Workspace L38–92'
                    : 'Motor L93–100'}
                </span>
              </div>

              {/* Top 5 Decoded Predictions */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold text-slate-300 block">
                  Top Decoded Vocabulary Predictions:
                </span>
                <div className="space-y-1.5">
                  {activeCell.topTokens.map((t, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className={`font-semibold ${idx === 0 ? 'text-emerald-400' : 'text-slate-300'}`}>
                          {idx + 1}. "{t.token}"
                        </span>
                        <span className="text-slate-400 font-sans">{(t.prob * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            idx === 0 ? 'bg-emerald-400' : idx === 1 ? 'bg-indigo-400' : 'bg-slate-600'
                          }`}
                          style={{ width: `${Math.max(2, t.prob * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Pinned Coordinates List */}
          <div className="pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-300 flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" />
                Pinned Coordinates ({jLens.pinnedCoordinates.length}/5)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {jLens.pinnedCoordinates.map((coord, i) => (
                <span
                  key={i}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1"
                >
                  P{coord.position}:L{coord.layer}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
