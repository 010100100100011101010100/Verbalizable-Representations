export type TermCategory = 
  | 'architecture' 
  | 'mathematics' 
  | 'phenomenon' 
  | 'alignment' 
  | 'empirical';

export interface TooltipNode {
  id: string; // e.g. 'global_workspace', 'j_lens', 'residual_stream'
  title: string;
  shortDefinition: string;
  detailedExplanation: string;
  latexFormula?: string;
  relatedTermIds: string[]; // Term IDs linked inside this card text
  category: TermCategory;
  paperSectionRef?: string; // e.g. "Section 3.2"
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RectBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface TooltipPosition {
  x: number;
  y: number;
  placement: 'top' | 'bottom' | 'left' | 'right';
  width: number;
  height: number;
}

export interface SafeCorridor {
  triggerRect: RectBounds;
  cardRect: RectBounds;
  polygonPoints: Point2D[]; // Points defining safe trapezoid corridor between trigger & card
}

export interface TooltipInstance {
  id: string; // Unique instance ID (e.g. `inst-global_workspace-depth0`)
  depth: number; // 0, 1, 2, 3 (capped at 4 levels max)
  termId: string;
  node: TooltipNode;
  triggerElementId?: string;
  position: TooltipPosition;
  parentId: string | null;
  childId: string | null;
  isLocked: boolean; // Auto-locked after 500ms hover or manual pin click
  lockProgress: number; // 0.0 to 1.0 during 500ms hover
  safeCorridor: SafeCorridor | null;
  hasCycle: boolean; // Set to true if term exists earlier in active chain
  cyclePath?: string[];
}

export interface TooltipState {
  activeChain: TooltipInstance[];
  hoverTimerId: number | null;
  lockTimerId: number | null;
  pendingTermId: string | null;
  pendingParentId: string | null;
  pendingTriggerRect: RectBounds | null;
}

export interface TooltipContextType {
  activeChain: TooltipInstance[];
  onTermHover: (termId: string, triggerRect: RectBounds, parentInstanceId?: string) => void;
  onTermUnhover: (termId: string, parentInstanceId?: string) => void;
  onCardMouseEnter: (instanceId: string) => void;
  onCardMouseLeave: (instanceId: string) => void;
  onLockPinToggle: (instanceId: string) => void;
  closeAllTooltips: () => void;
  pruneToDepth: (depth: number) => void;
}
