import React from 'react';
import { useTooltip } from '../../context/TooltipContext';

interface TooltipTriggerProps {
  termId: string;
  label?: string;
  parentInstanceId?: string;
  className?: string;
  children?: React.ReactNode;
}

export const TooltipTrigger: React.FC<TooltipTriggerProps> = ({
  termId,
  label,
  parentInstanceId,
  className = '',
  children,
}) => {
  const { onTermHover, onTermUnhover } = useTooltip();

  return (
    <span
      className={`inline-term-trigger cursor-pointer text-indigo-400 underline decoration-indigo-500/50 underline-offset-4 font-medium hover:text-indigo-300 hover:decoration-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-1 py-0.5 rounded transition-all ${className}`}
      onMouseEnter={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onTermHover(termId, rect, parentInstanceId);
      }}
      onMouseLeave={() => {
        onTermUnhover(termId, parentInstanceId);
      }}
    >
      {children || label || termId}
    </span>
  );
};
