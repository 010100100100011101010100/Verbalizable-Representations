import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
} from 'react';
import {
  TooltipInstance,
  TooltipContextType,
  RectBounds,
  Point2D,
  TooltipNode,
} from '../types/tooltip';
import { TERMS_DICTIONARY } from '../data/termsDictionary';
import {
  isPointInPolygon,
  isPointInRect,
  calculateOptimalPlacement,
  computeSafeCorridor,
  detectGraphCycle,
} from '../utils/tooltipUtils';
import { SafeCorridorSvg } from '../components/tooltip/SafeCorridorSvg';
import { TooltipCard } from '../components/tooltip/TooltipCard';

export interface ExtendedTooltipContextType extends TooltipContextType {
  showCorridorOverlay: boolean;
  setShowCorridorOverlay: (show: boolean) => void;
  hoverDelayMs: number;
  setHoverDelayMs: (ms: number) => void;
}

const TooltipContext = createContext<ExtendedTooltipContextType | undefined>(undefined);

export const TooltipProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeChain, setActiveChain] = useState<TooltipInstance[]>([]);
  const [showCorridorOverlay, setShowCorridorOverlay] = useState<boolean>(false);
  const [hoverDelayMs, setHoverDelayMs] = useState<number>(300);

  // References for active timers
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const graceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Store pending term hover info while 300ms hover delay timer is ticking
  const pendingHoverRef = useRef<{
    termId: string;
    triggerRect: RectBounds;
    parentInstanceId?: string;
  } | null>(null);

  const closeAllTooltips = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (graceTimerRef.current) {
      clearTimeout(graceTimerRef.current);
      graceTimerRef.current = null;
    }
    pendingHoverRef.current = null;
    setActiveChain([]);
  }, []);

  const pruneToDepth = useCallback((depth: number) => {
    setActiveChain((prev) => prev.filter((item) => item.depth < depth));
  }, []);

  // Internal execution function to spawn tooltip instance after 300ms hover delay
  const executeSpawnTooltip = useCallback(
    (termId: string, triggerRect: RectBounds, parentInstanceId?: string) => {
      setActiveChain((prevChain) => {
        // Calculate current depth
        const parentIndex = parentInstanceId
          ? prevChain.findIndex((inst) => inst.id === parentInstanceId)
          : -1;
        const currentDepth = parentIndex >= 0 ? prevChain[parentIndex].depth + 1 : 0;

        // Soft cap depth at 4 levels (depths 0, 1, 2, 3)
        if (currentDepth >= 4) {
          console.warn(`[TooltipEngine] Maximum depth limit reached (4 levels max). Suppressing depth ${currentDepth}.`);
          return prevChain;
        }

        // Graph Cycle Detection
        const cycleInfo = detectGraphCycle(prevChain, termId, parentInstanceId);

        // Fetch definition node from dictionary or generate fallback
        const node: TooltipNode = TERMS_DICTIONARY[termId] || {
          id: termId,
          title: termId.replace(/_/g, ' ').toUpperCase(),
          shortDefinition: `Technical paper term definition for ${termId}.`,
          detailedExplanation: `Detailed mechanistic interpretability explanation for ${termId}.`,
          category: 'architecture',
          relatedTermIds: [],
        };

        const instanceId = `inst-${termId}-depth${currentDepth}-${Date.now()}`;

        // Calculate placement and bounds
        const cardWidth = 330;
        const cardHeight = 240;
        const { x, y, placement } = calculateOptimalPlacement(
          triggerRect,
          cardWidth,
          cardHeight
        );

        const cardRect: RectBounds = {
          left: x,
          top: y,
          right: x + cardWidth,
          bottom: y + cardHeight,
          width: cardWidth,
          height: cardHeight,
        };

        const corridor = computeSafeCorridor(triggerRect, cardRect, placement);

        const newInstance: TooltipInstance = {
          id: instanceId,
          depth: currentDepth,
          termId,
          node,
          position: { x, y, placement, width: cardWidth, height: cardHeight },
          parentId: parentInstanceId || null,
          childId: null,
          isLocked: false,
          lockProgress: 0,
          safeCorridor: corridor,
          hasCycle: cycleInfo.hasCycle,
          cyclePath: cycleInfo.cyclePath,
        };

        // Truncate chain at parent index and append new instance
        const baseChain = parentIndex >= 0 ? prevChain.slice(0, parentIndex + 1) : [];
        if (parentIndex >= 0) {
          baseChain[parentIndex] = { ...baseChain[parentIndex], childId: instanceId };
        }

        return [...baseChain, newInstance];
      });
    },
    []
  );

  // 300ms Hover Trigger Handler
  const onTermHover = useCallback(
    (termId: string, triggerRect: RectBounds, parentInstanceId?: string) => {
      // Clear any pending grace retraction
      if (graceTimerRef.current) {
        clearTimeout(graceTimerRef.current);
        graceTimerRef.current = null;
      }

      // If timer active for different term, reset timer
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }

      pendingHoverRef.current = { termId, triggerRect, parentInstanceId };

      hoverTimerRef.current = setTimeout(() => {
        if (pendingHoverRef.current) {
          executeSpawnTooltip(
            pendingHoverRef.current.termId,
            pendingHoverRef.current.triggerRect,
            pendingHoverRef.current.parentInstanceId
          );
          pendingHoverRef.current = null;
        }
        hoverTimerRef.current = null;
      }, hoverDelayMs);
    },
    [executeSpawnTooltip, hoverDelayMs]
  );

  // Unhover Handler with Grace Period Retraction
  const onTermUnhover = useCallback((termId: string, parentInstanceId?: string) => {
    // If pending hover timer running for this term, cancel it immediately
    if (pendingHoverRef.current && pendingHoverRef.current.termId === termId) {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
      pendingHoverRef.current = null;
    }

    // Schedule 150ms grace period retraction for unlocked tooltips
    if (graceTimerRef.current) {
      clearTimeout(graceTimerRef.current);
    }

    graceTimerRef.current = setTimeout(() => {
      setActiveChain((prev) => {
        // If the child tooltip spawned from parentInstanceId is unlocked, prune it
        if (parentInstanceId) {
          const parentIdx = prev.findIndex((inst) => inst.id === parentInstanceId);
          if (parentIdx >= 0 && parentIdx + 1 < prev.length) {
            const childInst = prev[parentIdx + 1];
            if (!childInst.isLocked) {
              return prev.slice(0, parentIdx + 1);
            }
          }
        } else if (prev.length > 0 && !prev[0].isLocked) {
          // Unhover root term -> prune unlocked root
          return prev.slice(1);
        }
        return prev;
      });
      graceTimerRef.current = null;
    }, 150);
  }, []);

  // Ancestor Hovering & Card Enter Handler (Locks card and prunes unlocked deeper children)
  const onCardMouseEnter = useCallback((instanceId: string) => {
    if (graceTimerRef.current) {
      clearTimeout(graceTimerRef.current);
      graceTimerRef.current = null;
    }

    setActiveChain((prev) => {
      const idx = prev.findIndex((inst) => inst.id === instanceId);
      if (idx === -1) return prev;

      // Lock current card and prune unlocked children deeper than current card
      return prev.map((inst, i) => {
        if (i === idx) {
          return { ...inst, isLocked: true };
        }
        return inst;
      }).filter((inst, i) => {
        if (i <= idx) return true;
        return inst.isLocked; // Keep locked children, prune unlocked children
      });
    });
  }, []);

  // Card Mouse Leave Handler
  const onCardMouseLeave = useCallback((instanceId: string) => {
    if (graceTimerRef.current) {
      clearTimeout(graceTimerRef.current);
    }

    graceTimerRef.current = setTimeout(() => {
      setActiveChain((prev) => {
        const idx = prev.findIndex((inst) => inst.id === instanceId);
        if (idx >= 0 && !prev[idx].isLocked) {
          return prev.slice(0, idx);
        }
        return prev;
      });
      graceTimerRef.current = null;
    }, 150);
  }, []);

  // Manual Pin Lock Toggle Handler
  const onLockPinToggle = useCallback((instanceId: string) => {
    setActiveChain((prev) =>
      prev.map((inst) => (inst.id === instanceId ? { ...inst, isLocked: !inst.isLocked } : inst))
    );
  }, []);

  // Keyboard ESC Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllTooltips();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeAllTooltips]);

  // Global Mouse Movement Listener for Safe Corridor Polygon Bounds
  useEffect(() => {
    if (activeChain.length === 0) return;

    const handleMouseMove = (e: MouseEvent) => {
      const point: Point2D = { x: e.clientX, y: e.clientY };

      setActiveChain((prevChain) => {
        let modified = false;
        const nextChain = prevChain.filter((inst) => {
          if (inst.isLocked) return true; // Locked tooltips are never pruned by mouse movement

          const cardRect: RectBounds = {
            left: inst.position.x,
            top: inst.position.y,
            right: inst.position.x + inst.position.width,
            bottom: inst.position.y + inst.position.height,
            width: inst.position.width,
            height: inst.position.height,
          };

          const inCard = isPointInRect(point, cardRect, 2);
          const inTrigger = inst.safeCorridor ? isPointInRect(point, inst.safeCorridor.triggerRect, 2) : false;
          const inCorridor = inst.safeCorridor ? isPointInPolygon(point, inst.safeCorridor.polygonPoints) : false;

          if (!inCard && !inTrigger && !inCorridor) {
            modified = true;
            return false;
          }
          return true;
        });

        return modified ? nextChain : prevChain;
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [activeChain.length]);

  // Provider value memoization
  const contextValue = useMemo<ExtendedTooltipContextType>(
    () => ({
      activeChain,
      onTermHover,
      onTermUnhover,
      onCardMouseEnter,
      onCardMouseLeave,
      onLockPinToggle,
      closeAllTooltips,
      pruneToDepth,
      showCorridorOverlay,
      setShowCorridorOverlay,
      hoverDelayMs,
      setHoverDelayMs,
    }),
    [
      activeChain,
      onTermHover,
      onTermUnhover,
      onCardMouseEnter,
      onCardMouseLeave,
      onLockPinToggle,
      closeAllTooltips,
      pruneToDepth,
      showCorridorOverlay,
      hoverDelayMs,
    ]
  );

  return (
    <TooltipContext.Provider value={contextValue}>
      {children}

      {/* Safe Corridor SVG Overlay */}
      <SafeCorridorSvg
        activeChain={activeChain}
        showDebugCorridor={showCorridorOverlay}
      />

      {/* Render Active Tooltip Cards Overlay */}
      {activeChain.map((instance) => (
        <TooltipCard key={instance.id} instance={instance} />
      ))}
    </TooltipContext.Provider>
  );
};

export const useTooltip = (): ExtendedTooltipContextType => {
  const context = useContext(TooltipContext);
  if (!context) {
    throw new Error('useTooltip must be used within a TooltipProvider');
  }
  return context;
};
