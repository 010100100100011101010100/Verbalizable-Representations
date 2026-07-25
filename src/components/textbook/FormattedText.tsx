import React from 'react';
import { KatexMath } from './KatexMath';
import { useTooltip } from '../../context/TooltipContext';
import { TooltipTrigger } from '../tooltip/TooltipTrigger';
import { FootnoteRef } from './Footnote';
import { CitationRef } from './Citation';

interface FormattedTextProps {
  text: string;
  className?: string;
  parentInstanceId?: string;
  onTermHover?: (termId: string, rect: DOMRect) => void;
  onTermUnhover?: (termId: string) => void;
}

export const FormattedText: React.FC<FormattedTextProps> = ({
  text,
  className = '',
  parentInstanceId,
  onTermHover,
  onTermUnhover,
}) => {
  let contextTooltip: ReturnType<typeof useTooltip> | null = null;
  try {
    contextTooltip = useTooltip();
  } catch {
    contextTooltip = null;
  }

  // Regex splits by block math $$...$$, inline math $...$, term tags [term:id|label], fn tags [fn:1], and cite tags [cite:id|label]
  const parts = text.split(
    /(\$\$[\s\S]*?\$\$|\$.*?\$|\[term:[a-zA-Z0-9_-]+(?:\|[^\]]*)?\]|\[fn:\d+(?:\|[^\]]*)?\]|\[cite:[a-zA-Z0-9_-]+(?:\|[^\]]*)?\])/g
  );

  return (
    <span className={`formatted-text-wrapper ${className}`}>
      {parts.map((part, idx) => {
        if (!part) return null;

        // Display math $$...$$
        if (part.startsWith('$$') && part.endsWith('$$')) {
          const math = part.slice(2, -2).trim();
          return <KatexMath key={idx} math={math} block={true} />;
        }

        // Inline math $...$
        if (part.startsWith('$') && part.endsWith('$')) {
          const math = part.slice(1, -1).trim();
          return <KatexMath key={idx} math={math} inline={true} />;
        }

        // Term Trigger Tag [term:termId|Display Text] or [term:termId]
        if (part.startsWith('[term:') && part.endsWith(']')) {
          const inner = part.slice(6, -1);
          const pipeIdx = inner.indexOf('|');
          const termId = pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner;
          const displayLabel = pipeIdx >= 0 ? inner.slice(pipeIdx + 1) : undefined;

          if (onTermHover || onTermUnhover) {
            return (
              <span
                key={idx}
                className="inline-term-trigger cursor-pointer text-indigo-400 underline decoration-indigo-500/50 underline-offset-4 font-medium hover:text-indigo-300 hover:decoration-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-1 py-0.5 rounded transition-all"
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  if (onTermHover) {
                    onTermHover(termId, rect);
                  } else if (contextTooltip) {
                    contextTooltip.onTermHover(termId, rect, parentInstanceId);
                  }
                }}
                onMouseLeave={() => {
                  if (onTermUnhover) {
                    onTermUnhover(termId);
                  } else if (contextTooltip) {
                    contextTooltip.onTermUnhover(termId, parentInstanceId);
                  }
                }}
              >
                {displayLabel || termId}
              </span>
            );
          }

          return (
            <TooltipTrigger
              key={idx}
              termId={termId}
              label={displayLabel}
              parentInstanceId={parentInstanceId}
            />
          );
        }

        // Footnote Tag [fn:1] or [fn:1|text]
        if (part.startsWith('[fn:') && part.endsWith(']')) {
          const inner = part.slice(4, -1);
          const pipeIdx = inner.indexOf('|');
          const fnIdStr = pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner;
          const fnText = pipeIdx >= 0 ? inner.slice(pipeIdx + 1) : undefined;
          const fnId = parseInt(fnIdStr, 10);

          return <FootnoteRef key={idx} id={fnId} text={fnText} />;
        }

        // Citation Tag [cite:gurnee2026] or [cite:gurnee2026|Gurnee et al., 2026]
        if (part.startsWith('[cite:') && part.endsWith(']')) {
          const inner = part.slice(6, -1);
          const pipeIdx = inner.indexOf('|');
          const citeId = pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner;
          const displayLabel = pipeIdx >= 0 ? inner.slice(pipeIdx + 1) : undefined;

          return <CitationRef key={idx} id={citeId} label={displayLabel} />;
        }

        // Standard text
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
};
