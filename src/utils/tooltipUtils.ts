import { Point2D, RectBounds, SafeCorridor, TooltipInstance } from '../types/tooltip';

/**
 * Point-in-Polygon test using Ray-Casting (Even-Odd Rule).
 * Determines if cursor point (x, y) is inside the safe corridor polygon.
 */
export function isPointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
  const { x, y } = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Checks if point (x, y) is inside a rectangular bounding box with optional padding.
 */
export function isPointInRect(point: Point2D, rect: RectBounds, pad: number = 0): boolean {
  return (
    point.x >= rect.left - pad &&
    point.x <= rect.right + pad &&
    point.y >= rect.top - pad &&
    point.y <= rect.bottom + pad
  );
}

/**
 * Calculates optimal card position and placement direction relative to trigger rect and viewport bounds.
 */
export function calculateOptimalPlacement(
  triggerRect: RectBounds,
  cardWidth: number = 320,
  cardHeight: number = 240,
  viewportWidth: number = typeof window !== 'undefined' ? window.innerWidth : 1280,
  viewportHeight: number = typeof window !== 'undefined' ? window.innerHeight : 800
): { x: number; y: number; placement: 'top' | 'bottom' | 'left' | 'right' } {
  const gap = 8;
  let placement: 'top' | 'bottom' | 'left' | 'right' = 'bottom';

  // Default preferred placement: bottom
  let x = triggerRect.left;
  let y = triggerRect.bottom + gap;

  // Check bottom overflow -> switch to top
  if (y + cardHeight > viewportHeight - 12) {
    if (triggerRect.top - cardHeight - gap > 12) {
      placement = 'top';
      y = triggerRect.top - cardHeight - gap;
    } else {
      // Switch to right or left if top/bottom tight
      if (triggerRect.right + cardWidth + gap < viewportWidth - 12) {
        placement = 'right';
        x = triggerRect.right + gap;
        y = Math.min(triggerRect.top, Math.max(12, viewportHeight - cardHeight - 12));
      } else {
        placement = 'left';
        x = Math.max(12, triggerRect.left - cardWidth - gap);
        y = Math.min(triggerRect.top, Math.max(12, viewportHeight - cardHeight - 12));
      }
    }
  }

  // Adjust horizontal placement for top/bottom to stay within viewport
  if (placement === 'top' || placement === 'bottom') {
    if (x + cardWidth > viewportWidth - 12) {
      x = Math.max(12, viewportWidth - cardWidth - 12);
    }
    if (x < 12) {
      x = 12;
    }
  }

  return { x, y, placement };
}

/**
 * Calculates safe corridor polygon points connecting trigger bounds to card bounds based on placement direction.
 */
export function computeSafeCorridor(
  triggerRect: RectBounds,
  cardRect: RectBounds,
  placement: 'top' | 'bottom' | 'left' | 'right',
  pad: number = 6,
  overlap: number = 8
): SafeCorridor {
  let polygonPoints: Point2D[] = [];

  switch (placement) {
    case 'bottom': {
      // Trigger above, Card below
      polygonPoints = [
        { x: triggerRect.left - pad, y: triggerRect.top - pad },
        { x: triggerRect.right + pad, y: triggerRect.top - pad },
        { x: Math.max(triggerRect.right, cardRect.right) + pad, y: cardRect.top + overlap },
        { x: Math.min(triggerRect.left, cardRect.left) - pad, y: cardRect.top + overlap },
      ];
      break;
    }
    case 'top': {
      // Card above, Trigger below
      polygonPoints = [
        { x: Math.min(triggerRect.left, cardRect.left) - pad, y: cardRect.bottom - overlap },
        { x: Math.max(triggerRect.right, cardRect.right) + pad, y: cardRect.bottom - overlap },
        { x: triggerRect.right + pad, y: triggerRect.bottom + pad },
        { x: triggerRect.left - pad, y: triggerRect.bottom + pad },
      ];
      break;
    }
    case 'right': {
      // Trigger left, Card right
      polygonPoints = [
        { x: triggerRect.left - pad, y: triggerRect.top - pad },
        { x: cardRect.left + overlap, y: Math.min(triggerRect.top, cardRect.top) - pad },
        { x: cardRect.left + overlap, y: Math.max(triggerRect.bottom, cardRect.bottom) + pad },
        { x: triggerRect.left - pad, y: triggerRect.bottom + pad },
      ];
      break;
    }
    case 'left': {
      // Card left, Trigger right
      polygonPoints = [
        { x: cardRect.right - overlap, y: Math.min(triggerRect.top, cardRect.top) - pad },
        { x: triggerRect.right + pad, y: triggerRect.top - pad },
        { x: triggerRect.right + pad, y: triggerRect.bottom + pad },
        { x: cardRect.right - overlap, y: Math.max(triggerRect.bottom, cardRect.bottom) + pad },
      ];
      break;
    }
  }

  return {
    triggerRect,
    cardRect,
    polygonPoints,
  };
}

export interface CycleInfo {
  hasCycle: boolean;
  cyclePath: string[]; // e.g. ["global_workspace", "residual_stream", "j_lens", "global_workspace"]
  targetTermTitle?: string;
  ancestorDepth?: number;
}

/**
 * Detects graph cycles in the active tooltip chain up to parentInstanceId.
 */
export function detectGraphCycle(
  activeChain: TooltipInstance[],
  targetTermId: string,
  parentInstanceId?: string
): CycleInfo {
  let activePath = activeChain;
  if (parentInstanceId) {
    const parentIdx = activeChain.findIndex((inst) => inst.id === parentInstanceId);
    if (parentIdx >= 0) {
      activePath = activeChain.slice(0, parentIdx + 1);
    }
  }

  // Check if targetTermId is already an ancestor in the active path
  const ancestorIndex = activePath.findIndex((inst) => inst.termId === targetTermId);

  if (ancestorIndex !== -1) {
    const cycleSubPath = activePath.slice(ancestorIndex).map((inst) => inst.termId);
    cycleSubPath.push(targetTermId);

    return {
      hasCycle: true,
      cyclePath: cycleSubPath,
      targetTermTitle: activePath[ancestorIndex].node.title,
      ancestorDepth: activePath[ancestorIndex].depth,
    };
  }

  return {
    hasCycle: false,
    cyclePath: [],
  };
}
