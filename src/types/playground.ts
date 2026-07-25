export type PaperSectionId = 
  | 'intro'
  | 'methods'
  | 'global_workspace'
  | 'structure_supports_function'
  | 'alignment_auditing'
  | 'discussion';

// --- Widget 1: J-Lens Slice Explorer ---
export type PresetTrajectory = 'counting' | 'halfway' | 'done' | 'consciousness';

export interface LogitRankCell {
  position: number;
  layer: number;
  rank: number;
  targetToken: string;
  topTokens: Array<{ token: string; prob: number }>;
}

export interface JLensState {
  selectedPreset: PresetTrajectory;
  selectedLayer: number;
  selectedPosition: number;
  hoveredCell: LogitRankCell | null;
  pinnedCoordinates: Array<{ position: number; layer: number }>;
  showHeatmap: boolean;
  colorScale: 'log_rank' | 'probability';
}

// --- Widget 2: Jacobian Vector Projection Pipeline ---
export interface PerturbationPoint {
  layer: number;
  originalLogit: number;
  perturbedLogit: number;
  projectionCosineSim: number;
  residualNorm: number;
}

export interface PerturbationState {
  layerIndex: number; // 0 to 100
  perturbationDirection: 'verbalizable' | 'orthogonal' | 'noise';
  magnitude: number; // 0.0 to 5.0
  targetToken: string;
  originalLogit: number;
  perturbedLogit: number;
  projectionCosineSim: number;
  isSimulating: boolean;
  layerHistory: PerturbationPoint[];
}

// --- Widget 3: Concept Swap & Introspective Injection Simulator ---
export interface VectorSwapConfig {
  sourceConcept: string; // e.g. "Soccer"
  targetConcept: string; // e.g. "Rugby"
  swapAlpha: number; // 0.0 to 1.0
  injectionLayer: number; // 0 to 100
}

export type ThoughtInjectionPreset = 'lightning' | 'elephant' | 'custom';

export interface ConceptSwapState {
  activeTab: 'vector_swap' | 'thought_injection';
  swapConfig: VectorSwapConfig;
  injectionPreset: ThoughtInjectionPreset;
  customInjectionPrompt: string;
  injectionStrength: number;
  basePrompt: string;
  originalCompletion: string;
  modifiedCompletion: string;
  workspaceIgnitionLevel: number; // 0.0 to 1.0
}

// --- Widget 4: Layer Ignition & CKA Explorer ---
export type LayerRegion = 'sensory' | 'workspace' | 'motor';

export interface IgnitionCurvePoint {
  layer: number;
  alpha: number; // Prompt ambiguity level (0.0 = unambiguous, 1.0 = highly ambiguous)
  ignitionProbability: number;
  entropy: number;
}

export interface LayerIgnitionState {
  selectedRegion: LayerRegion | 'all';
  ambiguityAlpha: number; // 0.0 to 1.0
  highlightedLayer: number | null;
  comparisonLayer: number | null;
  showIgnitionThreshold: boolean;
}

// --- Widget 5: J-Space Capacity & Categorical Displacement Simulator ---
export type CategoryType = 'animal' | 'color' | 'tool' | 'abstract';
export type EvictionStrategy = 'FIFO' | 'LeastKurtosis';

export interface WorkspaceSlot {
  id: number; // 1 to 25
  filled: boolean;
  conceptName: string | null;
  category: CategoryType | null;
  logitKurtosis: number;
}

export type WordListPreset = 'animals' | 'colors' | 'mixed';

export interface PushableConcept {
  name: string;
  category: CategoryType;
  kurtosis: number;
}

export interface JSpaceCapacityState {
  maxCapacity: number; // 25 slots
  activeSlots: WorkspaceSlot[];
  currentPreset: WordListPreset;
  pushedWords: string[];
  evictedWords: string[];
  occupancyCount: number;
  evictionStrategy: EvictionStrategy;
}

// --- Widget 6: Alignment Audit Ablation Visualizer ---
export interface AuditTranscript {
  id: string;
  title: string;
  prompt: string;
  unablatedResponse: string; // Internal monologue showing honeypot eval awareness
  ablatedResponse: string; // Response with eval awareness ablated
  evalAwarenessTokens: string[]; // e.g. ['fake', 'fictional', 'eval', 'audit']
  riskScoreUnablated: number;
  riskScoreAblated: number;
}

export interface AlignmentAuditState {
  selectedTranscriptId: string;
  isAblated: boolean;
  ablatedKeywords: string[];
  introspectionScore: number;
  deceptiveAlignmentDetected: boolean;
  highlightEvalAwareness: boolean;
}

// --- Combined Playground View State ---
export type ActiveWidgetTab = 
  | 'j_lens'
  | 'jacobian_pipeline'
  | 'concept_swap'
  | 'layer_ignition'
  | 'j_space_capacity'
  | 'alignment_audit';

export interface PlaygroundGlobalState {
  activeWidget: ActiveWidgetTab;
  jLens: JLensState;
  jacobian: PerturbationState;
  conceptSwap: ConceptSwapState;
  layerIgnition: LayerIgnitionState;
  jSpace: JSpaceCapacityState;
  alignmentAudit: AlignmentAuditState;
}

export interface PlaygroundContextType {
  state: PlaygroundGlobalState;
  setActiveWidget: (widget: ActiveWidgetTab) => void;
  setSelectedLayer: (layer: number) => void;
  setAblationMode: (isAblated: boolean) => void;
  updateJLensState: (updates: Partial<JLensState>) => void;
  updateJacobianState: (updates: Partial<PerturbationState>) => void;
  updateConceptSwapState: (updates: Partial<ConceptSwapState>) => void;
  updateLayerIgnitionState: (updates: Partial<LayerIgnitionState>) => void;
  updateJSpaceState: (updates: Partial<JSpaceCapacityState>) => void;
  updateAlignmentAuditState: (updates: Partial<AlignmentAuditState>) => void;
  pushConcept: (input: PushableConcept | PushableConcept[]) => void;
}
