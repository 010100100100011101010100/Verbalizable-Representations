import React, { useMemo } from 'react';
import katex from 'katex';

interface KatexMathProps {
  math: string;
  block?: boolean;
  inline?: boolean;
  className?: string;
}

export const KatexMath: React.FC<KatexMathProps> = ({
  math,
  block = false,
  inline = false,
  className = '',
}) => {
  const isInline = inline || (!block);

  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: !isInline,
        throwOnError: false,
        output: 'htmlAndMathml',
      });
    } catch (err) {
      console.error('KaTeX rendering error for equation:', math, err);
      const escapedMath = String(math).replace(/[&<>"']/g, (m) => {
        switch (m) {
          case '&': return '&amp;';
          case '<': return '&lt;';
          case '>': return '&gt;';
          case '"': return '&quot;';
          case "'": return '&#39;';
          default: return m;
        }
      });
      return `<span class="katex-error text-rose-400 font-mono text-xs">[Math Render Error: ${escapedMath}]</span>`;
    }
  }, [math, isInline]);

  if (isInline) {
    return (
      <span
        className={`inline-katex px-1 font-mono text-slate-100 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      className={`block-katex my-4 overflow-x-auto py-3 px-4 rounded-xl bg-slate-900/80 border border-slate-800 text-center shadow-inner ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
