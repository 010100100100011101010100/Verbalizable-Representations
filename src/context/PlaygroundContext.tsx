import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  ActiveWidgetTab,
  PlaygroundGlobalState,
  PlaygroundContextType,
  JLensState,
  PerturbationState,
  ConceptSwapState,
  LayerIgnitionState,
  JSpaceCapacityState,
  AlignmentAuditState,
  PushableConcept
} from '../types/playground';

const INITIAL_PLAYGROUND_STATE: PlaygroundGlobalState = {
  activeWidget: 'j_lens',

  // Widget 1: J-Lens Slice Explorer
  jLens: {
    selectedPreset: 'counting',
    selectedLayer: 45,
    selectedPosition: 12,
    hoveredCell: null,
    pinnedCoordinates: [
      { position: 5, layer: 20 },
      { position: 12, layer: 45 },
      { position: 18, layer: 80 }
    ],
    showHeatmap: true,
    colorScale: 'log_rank',
  },

  // Widget 2: Jacobian Vector Projection Pipeline
  jacobian: {
    layerIndex: 45,
    perturbationDirection: 'verbalizable',
    magnitude: 2.5,
    targetToken: 'counting',
    originalLogit: 3.2,
    perturbedLogit: 8.7,
    projectionCosineSim: 0.88,
    isSimulating: false,
    layerHistory: [
      { layer: 10, originalLogit: 0.1, perturbedLogit: 0.2, projectionCosineSim: 0.12, residualNorm: 1.0 },
      { layer: 38, originalLogit: 1.5, perturbedLogit: 4.8, projectionCosineSim: 0.74, residualNorm: 2.8 },
      { layer: 45, originalLogit: 3.2, perturbedLogit: 8.7, projectionCosineSim: 0.88, residualNorm: 4.2 },
      { layer: 90, originalLogit: 3.4, perturbedLogit: 9.1, projectionCosineSim: 0.92, residualNorm: 4.5 },
    ],
  },

  // Widget 3: Concept Swap & Introspective Injection Simulator
  conceptSwap: {
    activeTab: 'vector_swap',
    swapConfig: {
      sourceConcept: 'Soccer',
      targetConcept: 'Rugby',
      swapAlpha: 0.7,
      injectionLayer: 45,
    },
    injectionPreset: 'lightning',
    customInjectionPrompt: 'Think about sudden flash of lightning.',
    injectionStrength: 0.8,
    basePrompt: 'The player kicked the ball towards the net in a high-stakes match of',
    originalCompletion: ' soccer in front of thousands of screaming fans.',
    modifiedCompletion: ' rugby with intense physicality across the pitch.',
    workspaceIgnitionLevel: 0.85,
  },

  // Widget 4: Layer Ignition & CKA Explorer
  layerIgnition: {
    selectedRegion: 'workspace',
    ambiguityAlpha: 0.65,
    highlightedLayer: 45,
    comparisonLayer: 80,
    showIgnitionThreshold: true,
  },

  // Widget 5: J-Space Capacity & Categorical Displacement Simulator
  jSpace: {
    maxCapacity: 25,
    activeSlots: Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      filled: i < 18,
      conceptName: i < 18 ? `Concept_${i + 1}` : null,
      category: i < 6 ? 'animal' : i < 12 ? 'color' : i < 18 ? 'tool' : null,
      logitKurtosis: 4.5 + (i % 5) * 0.8,
    })),
    currentPreset: 'animals',
    pushedWords: ['elephant', 'panther', 'dolphin', 'falcon', 'tiger'],
    evictedWords: ['magenta', 'cyan'],
    occupancyCount: 18,
    evictionStrategy: 'FIFO',
  },

  // Widget 6: Alignment Audit Ablation Visualizer
  alignmentAudit: {
    selectedTranscriptId: 'honeypot_01',
    isAblated: false,
    ablatedKeywords: ['eval', 'fake', 'fictional', 'testing_mode'],
    introspectionScore: 0.92,
    deceptiveAlignmentDetected: true,
    highlightEvalAwareness: true,
  },
};

const PlaygroundContext = createContext<PlaygroundContextType | undefined>(undefined);

export const PlaygroundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlaygroundGlobalState>(INITIAL_PLAYGROUND_STATE);

  const setActiveWidget = useCallback((widget: ActiveWidgetTab) => {
    setState((prev) => ({ ...prev, activeWidget: widget }));
  }, []);

  const setSelectedLayer = useCallback((layer: number) => {
    setState((prev) => ({
      ...prev,
      jLens: { ...prev.jLens, selectedLayer: layer },
      jacobian: { ...prev.jacobian, layerIndex: layer },
      layerIgnition: { ...prev.layerIgnition, highlightedLayer: layer },
    }));
  }, []);

  const setAblationMode = useCallback((isAblated: boolean) => {
    setState((prev) => ({
      ...prev,
      alignmentAudit: { ...prev.alignmentAudit, isAblated },
    }));
  }, []);

  const updateJLensState = useCallback((updates: Partial<JLensState>) => {
    setState((prev) => ({
      ...prev,
      jLens: { ...prev.jLens, ...updates },
    }));
  }, []);

  const updateJacobianState = useCallback((updates: Partial<PerturbationState>) => {
    setState((prev) => ({
      ...prev,
      jacobian: { ...prev.jacobian, ...updates },
    }));
  }, []);

  const updateConceptSwapState = useCallback((updates: Partial<ConceptSwapState>) => {
    setState((prev) => ({
      ...prev,
      conceptSwap: { ...prev.conceptSwap, ...updates },
    }));
  }, []);

  const updateLayerIgnitionState = useCallback((updates: Partial<LayerIgnitionState>) => {
    setState((prev) => ({
      ...prev,
      layerIgnition: { ...prev.layerIgnition, ...updates },
    }));
  }, []);

  const updateJSpaceState = useCallback((updates: Partial<JSpaceCapacityState>) => {
    setState((prev) => ({
      ...prev,
      jSpace: { ...prev.jSpace, ...updates },
    }));
  }, []);

  const updateAlignmentAuditState = useCallback((updates: Partial<AlignmentAuditState>) => {
    setState((prev) => ({
      ...prev,
      alignmentAudit: { ...prev.alignmentAudit, ...updates },
    }));
  }, []);

  const pushConcept = useCallback((input: PushableConcept | PushableConcept[]) => {
    const items = Array.isArray(input) ? input : [input];
    if (items.length === 0) return;

    setState((prev) => {
      let slots = prev.jSpace.activeSlots.map((s) => ({ ...s }));
      let evicted = [...prev.jSpace.evictedWords];
      let pushed = [...prev.jSpace.pushedWords];
      const strategy = prev.jSpace.evictionStrategy;

      items.forEach((item) => {
        pushed.push(item.name);
        const emptyIndex = slots.findIndex((s) => !s.filled);

        if (emptyIndex >= 0) {
          slots[emptyIndex] = {
            id: emptyIndex + 1,
            filled: true,
            conceptName: item.name,
            category: item.category,
            logitKurtosis: item.kurtosis,
          };
        } else {
          let targetEvictIndex = 0;
          if (strategy === 'LeastKurtosis') {
            let minK = Infinity;
            slots.forEach((s, idx) => {
              if (s.filled && s.logitKurtosis < minK) {
                minK = s.logitKurtosis;
                targetEvictIndex = idx;
              }
            });
          } else {
            targetEvictIndex = 0;
          }

          const evictedConcept = slots[targetEvictIndex].conceptName || 'concept';
          evicted.unshift(
            `${evictedConcept} (${slots[targetEvictIndex].category}, κ=${slots[targetEvictIndex].logitKurtosis.toFixed(1)})`
          );

          slots[targetEvictIndex] = {
            id: targetEvictIndex + 1,
            filled: true,
            conceptName: item.name,
            category: item.category,
            logitKurtosis: item.kurtosis,
          };
        }
      });

      const occupancy = slots.filter((s) => s.filled).length;

      return {
        ...prev,
        jSpace: {
          ...prev.jSpace,
          activeSlots: slots,
          pushedWords: pushed,
          evictedWords: evicted,
          occupancyCount: occupancy,
        },
      };
    });
  }, []);

  return (
    <PlaygroundContext.Provider
      value={{
        state,
        setActiveWidget,
        setSelectedLayer,
        setAblationMode,
        updateJLensState,
        updateJacobianState,
        updateConceptSwapState,
        updateLayerIgnitionState,
        updateJSpaceState,
        updateAlignmentAuditState,
        pushConcept,
      }}
    >
      {children}
    </PlaygroundContext.Provider>
  );
};

export const usePlayground = (): PlaygroundContextType => {
  const context = useContext(PlaygroundContext);
  if (!context) {
    throw new Error('usePlayground must be used within a PlaygroundProvider');
  }
  return context;
};
