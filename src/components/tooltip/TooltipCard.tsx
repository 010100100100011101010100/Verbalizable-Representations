import React, { useEffect } from 'react';
import { TooltipInstance } from '../../types/tooltip';
import { useTooltip } from '../../context/TooltipContext';
import { KatexMath } from '../textbook/KatexMath';
import { FormattedText } from '../textbook/FormattedText';
import { Lock, Pin, RefreshCw, AlertTriangle, BookOpen } from 'lucide-react';

export const TooltipCard: React.FC<{ instance: TooltipInstance }> = ({ instance }) => {
  const { onCardMouseEnter, onCardMouseLeave, onLockPinToggle } = useTooltip();

  // 500ms Auto-Lock timer on mount if unlocked
  useEffect(() => {
    if (instance.isLocked) return;

    const lockTimer = setTimeout(() => {
      onCardMouseEnter(instance.id);
    }, 500);

    return () => clearTimeout(lockTimer);
  }, [instance.id, instance.isLocked, onCardMouseEnter]);

  const isMaxDepth = instance.depth >= 3;

  return (
    <div
      id={instance.id}
      className="fixed z-50 w-[330px] rounded-xl border border-slate-700/80 bg-slate-900/95 p-4 shadow-2xl backdrop-blur-md transition-all duration-150 overflow-hidden text-slate-100"
      style={{ left: instance.position.x, top: instance.position.y }}
      onMouseEnter={() => onCardMouseEnter(instance.id)}
      onMouseLeave={() => onCardMouseLeave(instance.id)}
    >
      {/* 500ms Auto-Lock Progress Bar Fill at Top Edge */}
      {!instance.isLocked && (
        <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-indigo-500 via-cyan-400 to-amber-400 animate-progress-fill pointer-events-none" />
      )}

      {/* Card Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-2.5">
        <div className="flex items-center space-x-2 min-w-0">
          <span
            className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border flex-shrink-0 ${
              isMaxDepth
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
            }`}
          >
            {isMaxDepth ? 'Depth 3/4 (Max)' : `L${instance.depth}`}
          </span>
          <h4 className="text-sm font-semibold text-slate-100 truncate" title={instance.node.title}>
            {instance.node.title}
          </h4>
        </div>

        {/* Lock Pin Icon Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onLockPinToggle(instance.id);
          }}
          className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
            instance.isLocked
              ? 'text-amber-400 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent'
          }`}
          title={instance.isLocked ? 'Pinned (Locked in place)' : 'Unpinned (Click to pin)'}
        >
          {instance.isLocked ? (
            <Lock className="w-3.5 h-3.5" />
          ) : (
            <Pin className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Badges & Alerts */}
      <div className="space-y-2 mb-2.5">
        {/* Paper Section & Category Badges */}
        <div className="flex items-center justify-between text-[11px]">
          <span className="capitalize px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/60 font-medium">
            {instance.node.category}
          </span>
          {instance.node.paperSectionRef && (
            <span className="flex items-center gap-1 font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
              <BookOpen className="w-3 h-3 text-indigo-400" />
              <span>{instance.node.paperSectionRef}</span>
            </span>
          )}
        </div>

        {/* Circular Reference Alert Banner */}
        {instance.hasCycle && (
          <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2 animate-pulse">
            <RefreshCw className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block text-rose-300">
                Circular Reference: {instance.node.title}
              </strong>
              <p className="text-[11px] text-rose-200/90 mt-0.5 font-mono">
                {instance.cyclePath ? instance.cyclePath.join(' ➔ ') : 'Cycle detected in active chain'}
              </p>
            </div>
          </div>
        )}

        {/* Max Depth Alert Banner */}
        {isMaxDepth && !instance.hasCycle && (
          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span>Maximum depth soft cap reached (4 levels max).</span>
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="text-xs space-y-2.5 text-slate-300">
        <p className="font-medium text-slate-100 leading-snug">
          {instance.node.shortDefinition}
        </p>
        <div className="text-slate-300/90 leading-relaxed text-[11px]">
          <FormattedText
            text={instance.node.detailedExplanation}
            parentInstanceId={instance.id}
          />
        </div>

        {/* LaTeX Formula */}
        {instance.node.latexFormula && (
          <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 text-center font-mono text-cyan-300 my-2">
            <KatexMath math={instance.node.latexFormula} inline />
          </div>
        )}

        {/* Related Terms List */}
        {instance.node.relatedTermIds && instance.node.relatedTermIds.length > 0 && (
          <div className="pt-2 border-t border-slate-800/80">
            <span className="text-[10px] uppercase font-mono text-slate-400 block mb-1.5 tracking-wider">
              Related Concepts:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {instance.node.relatedTermIds.map((relId) => (
                <FormattedText
                  key={relId}
                  text={`[term:${relId}|${relId.replace(/_/g, ' ')}]`}
                  parentInstanceId={instance.id}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
