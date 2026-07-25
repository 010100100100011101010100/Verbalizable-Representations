import React from 'react';
import { TooltipInstance } from '../../types/tooltip';

interface SafeCorridorSvgProps {
  activeChain: TooltipInstance[];
  showDebugCorridor?: boolean;
}

export const SafeCorridorSvg: React.FC<SafeCorridorSvgProps> = ({
  activeChain,
  showDebugCorridor = false,
}) => {
  const activeCorridors = activeChain
    .filter((inst) => inst.safeCorridor && !inst.isLocked)
    .map((inst) => ({
      corridor: inst.safeCorridor!,
      instanceId: inst.id,
      depth: inst.depth,
    }));

  if (activeCorridors.length === 0) return null;

  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none z-40"
      style={{ top: 0, left: 0 }}
    >
      {activeCorridors.map(({ corridor, instanceId }) => {
        const pointsString = corridor.polygonPoints
          .map((p) => `${p.x},${p.y}`)
          .join(' ');

        return (
          <polygon
            key={`corridor-${instanceId}`}
            points={pointsString}
            fill={showDebugCorridor ? 'rgba(99, 102, 241, 0.2)' : 'transparent'}
            stroke={showDebugCorridor ? 'rgba(99, 102, 241, 0.5)' : 'none'}
            strokeWidth={showDebugCorridor ? 1.5 : 0}
            strokeDasharray={showDebugCorridor ? '4 2' : undefined}
            className="transition-all duration-150"
          />
        );
      })}
    </svg>
  );
};
