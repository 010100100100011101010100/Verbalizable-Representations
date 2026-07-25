import React, { useState } from 'react';
import { Footnote as FootnoteType } from '../../types/textbook';

interface FootnoteRefProps {
  id: number;
  text?: string;
}

export const FootnoteRef: React.FC<FootnoteRefProps> = ({ id, text }) => {
  const [showPopover, setShowPopover] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const elem = document.getElementById(`fn-${id}`);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
      elem.classList.add('ring-2', 'ring-indigo-500', 'bg-indigo-900/30');
      setTimeout(() => {
        elem.classList.remove('ring-2', 'ring-indigo-500', 'bg-indigo-900/30');
      }, 2000);
    }
  };

  return (
    <span className="relative inline-block">
      <a
        href={`#fn-${id}`}
        onClick={handleClick}
        onMouseEnter={() => setShowPopover(true)}
        onMouseLeave={() => setShowPopover(false)}
        className="inline-flex items-center justify-center text-[10px] font-mono font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-1.5 py-0.5 rounded-full border border-indigo-500/30 align-super ml-0.5 transition-colors cursor-pointer"
        title={text ? `Footnote ${id}: ${text}` : `Footnote ${id}`}
      >
        [{id}]
      </a>

      {showPopover && text && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs text-slate-200 z-40 pointer-events-none animate-fade-in leading-relaxed">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-indigo-400 font-bold mb-1">
            <span>FOOTNOTE [{id}]</span>
          </div>
          <p>{text}</p>
        </div>
      )}
    </span>
  );
};

interface FootnotePanelProps {
  footnotes: FootnoteType[];
}

export const FootnotePanel: React.FC<FootnotePanelProps> = ({ footnotes }) => {
  if (!footnotes || footnotes.length === 0) return null;

  return (
    <div className="mt-12 pt-6 border-t border-slate-800/80 space-y-3">
      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
        Section Footnotes
      </h4>
      <ol className="space-y-2 text-xs text-slate-400">
        {footnotes.map((fn) => (
          <li
            key={fn.id}
            id={`fn-${fn.id}`}
            className="flex items-start gap-2 p-2 rounded transition-all duration-300 hover:bg-slate-900/60"
          >
            <span className="font-mono text-indigo-400 font-bold text-[11px] min-w-[20px]">
              [{fn.id}]
            </span>
            <span className="flex-1 leading-relaxed text-slate-300">{fn.text}</span>
            <a
              href={`#ref-fn-${fn.id}`}
              className="text-indigo-400 hover:text-indigo-300 font-mono text-xs px-1"
              title="Jump back to reference"
            >
              ↩
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
};
