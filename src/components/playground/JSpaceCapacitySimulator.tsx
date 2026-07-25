import React, { useState } from 'react';
import { usePlayground } from '../../context/PlaygroundContext';
import { WorkspaceSlot, CategoryType, PushableConcept } from '../../types/playground';
import {
  ANIMAL_WORD_LIST,
  COLOR_WORD_LIST,
} from '../../data/widgetSimulationsData';
import { KatexMath } from '../textbook/KatexMath';
import { Layers, Plus, Trash2, RotateCcw, Activity } from 'lucide-react';

export const JSpaceCapacitySimulator: React.FC = () => {
  const { state, updateJSpaceState, pushConcept } = usePlayground();
  const { jSpace } = state;
  const [customWord, setCustomWord] = useState('');

  // Push concept helper supporting single concept (name+category+kurtosis or object) or batch array
  const handlePushConcept = (
    input: string | PushableConcept | PushableConcept[],
    category?: CategoryType,
    kurtosis?: number
  ) => {
    if (typeof input === 'string') {
      pushConcept({
        name: input,
        category: category || 'abstract',
        kurtosis: kurtosis ?? 4.0,
      });
    } else {
      pushConcept(input);
    }
  };

  const handleInjectAnimalPack = () => {
    const pack: PushableConcept[] = ANIMAL_WORD_LIST.slice(0, 5).map((item) => ({
      name: item.name,
      category: 'animal',
      kurtosis: item.kurtosis,
    }));
    handlePushConcept(pack);
  };

  const handleInjectColorPack = () => {
    const pack: PushableConcept[] = COLOR_WORD_LIST.slice(0, 5).map((item) => ({
      name: item.name,
      category: 'color',
      kurtosis: item.kurtosis,
    }));
    handlePushConcept(pack);
  };

  const handleCustomPush = () => {
    if (!customWord.trim()) return;
    const k = Number((3.5 + Math.random() * 4.5).toFixed(1));
    handlePushConcept(customWord.trim().toLowerCase(), 'abstract', k);
    setCustomWord('');
  };

  const handleReset = () => {
    const defaultSlots: WorkspaceSlot[] = Array.from({ length: 25 }, (_, i) => {
      const isFilled = i < 18;
      const isAnimal = i < 8;
      const isColor = i >= 8 && i < 18;
      let conceptName: string | null = null;
      let category: CategoryType | null = null;
      let logitKurtosis = 0;

      if (isAnimal) {
        conceptName = ANIMAL_WORD_LIST[i % ANIMAL_WORD_LIST.length].name;
        category = 'animal';
        logitKurtosis = ANIMAL_WORD_LIST[i % ANIMAL_WORD_LIST.length].kurtosis;
      } else if (isColor) {
        const idx = i - 8;
        conceptName = COLOR_WORD_LIST[idx % COLOR_WORD_LIST.length].name;
        category = 'color';
        logitKurtosis = COLOR_WORD_LIST[idx % COLOR_WORD_LIST.length].kurtosis;
      }

      return {
        id: i + 1,
        filled: isFilled,
        conceptName,
        category,
        logitKurtosis,
      };
    });

    updateJSpaceState({
      activeSlots: defaultSlots,
      pushedWords: ['elephant', 'panther', 'dolphin', 'falcon', 'tiger'],
      evictedWords: [],
      occupancyCount: 18,
      evictionStrategy: 'LeastKurtosis',
    });
  };

  const occupancyPercent = (jSpace.occupancyCount / jSpace.maxCapacity) * 100;

  return (
    <div className="space-y-6">
      {/* Header Banner & KaTeX Formula */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Layers className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-bold text-slate-100">
                Widget 5: J-Space Capacity & Categorical Displacement
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                ~25 Vector Occupancy Bottleneck
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Intermediate residual stream workspace layers exhibit an explicit capacity ceiling (<KatexMath math="\sim 25" inline /> orthogonal concept vectors with excess kurtosis <KatexMath math="\kappa > 3.0" inline />).
            </p>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Workspace</span>
          </button>
        </div>

        {/* KaTeX Math Callout */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="text-slate-400 font-semibold mr-1">Capacity Constraint:</span>
              <KatexMath math="\sum_{i=1}^K \mathbb{I}(\kappa(v_i) > \tau) \le 25" inline />
            </div>
            <div>
              <span className="text-slate-400 font-semibold mr-1">Excess Kurtosis:</span>
              <KatexMath math="\kappa(v) = \frac{\mathbb{E}[(X - \mu)^4]}{\sigma^4} - 3" inline />
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
            Strategy: {jSpace.evictionStrategy}
          </span>
        </div>
      </div>

      {/* Capacity Bar & Control Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-indigo-400" />
            Workspace Vector Load ({jSpace.occupancyCount} / 25 Slots Occupied)
          </span>
          <span className={`font-mono font-bold ${
            jSpace.occupancyCount >= 25 ? 'text-rose-400 animate-pulse' : jSpace.occupancyCount >= 20 ? 'text-amber-400' : 'text-emerald-400'
          }`}>
            {jSpace.occupancyCount >= 25 ? 'CAPACITY SATURATED (EVICTION ACTIVE)' : `${occupancyPercent.toFixed(0)}% Capacity`}
          </span>
        </div>

        <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              jSpace.occupancyCount >= 25 ? 'bg-rose-500' : jSpace.occupancyCount >= 20 ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
            style={{ width: `${Math.min(100, occupancyPercent)}%` }}
          ></div>
        </div>
      </div>

      {/* Main Grid: 25 Slot Matrix (Left 2 Cols) & Controls/Feed (Right 1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 25-Slot Occupancy Grid (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Active 25-Vector Slot Memory Grid
          </h4>

          <div className="grid grid-cols-5 gap-2.5">
            {jSpace.activeSlots.map((slot) => {
              const isFilled = slot.filled;
              const isAnimal = slot.category === 'animal';
              const isColor = slot.category === 'color';

              return (
                <div
                  key={slot.id}
                  className={`p-2.5 rounded-xl border text-xs flex flex-col justify-between h-20 transition-all ${
                    !isFilled
                      ? 'bg-slate-950/60 border-slate-800/80 text-slate-600 border-dashed'
                      : isAnimal
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : isColor
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                      : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>Slot #{slot.id}</span>
                    {isFilled && (
                      <span className="capitalize font-semibold">
                        {slot.category}
                      </span>
                    )}
                  </div>

                  {isFilled ? (
                    <div>
                      <span className="font-bold text-sm truncate block">{slot.conceptName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        κ = {slot.logitKurtosis.toFixed(1)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-600 italic">Empty Slot</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Control Panel & Eviction Feed (1 Col) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
          {/* Strategy Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Displacement Policy:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => updateJSpaceState({ evictionStrategy: 'LeastKurtosis' })}
                className={`p-2 text-xs font-semibold rounded-lg border transition-colors ${
                  jSpace.evictionStrategy === 'LeastKurtosis'
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                Least-Kurtosis (GWT)
              </button>
              <button
                onClick={() => updateJSpaceState({ evictionStrategy: 'FIFO' })}
                className={`p-2 text-xs font-semibold rounded-lg border transition-colors ${
                  jSpace.evictionStrategy === 'FIFO'
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                FIFO Queue
              </button>
            </div>
          </div>

          {/* Word List Injectors */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="text-xs font-semibold text-slate-300 block">
              Inject Semantic Vector Packs:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleInjectAnimalPack}
                className="py-2 px-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Animal Pack (High κ)</span>
              </button>
              <button
                onClick={handleInjectColorPack}
                className="py-2 px-3 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Color Pack (Lower κ)</span>
              </button>
            </div>
          </div>

          {/* Custom Concept Input */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="text-xs font-semibold text-slate-300 block">
              Push Single Concept:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. quantum"
                value={customWord}
                onChange={(e) => setCustomWord(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCustomPush()}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleCustomPush}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                Push
              </button>
            </div>
          </div>

          {/* Real-time Eviction Log */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              Eviction & Displacement History Log ({jSpace.evictedWords.length})
            </span>
            <div className="max-h-32 overflow-y-auto space-y-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] font-mono">
              {jSpace.evictedWords.length === 0 ? (
                <span className="text-slate-600 italic">No concepts evicted yet. Push &gt;25 vectors to trigger displacement.</span>
              ) : (
                jSpace.evictedWords.map((item, idx) => (
                  <div key={idx} className="text-rose-400 flex items-center gap-1">
                    <span>• Evicted</span>
                    <span className="font-semibold">{item}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
