import React, { useState } from 'react';
import { Citation as CitationType } from '../../types/textbook';
import { CITATIONS_DATA } from '../../data/citationsData';
import { ExternalLink, BookOpen } from 'lucide-react';

interface CitationRefProps {
  id: string; // Citation key e.g. "gurnee2026"
  label?: string; // Display label override
}

export const CitationRef: React.FC<CitationRefProps> = ({ id, label }) => {
  const [showPopover, setShowPopover] = useState(false);
  const citation: CitationType | undefined = CITATIONS_DATA[id];

  const displayText = label || (citation ? `(${citation.authors.split(',')[0]} et al., ${citation.year})` : `[cite:${id}]`);

  return (
    <span className="relative inline-block">
      <span
        onMouseEnter={() => setShowPopover(true)}
        onMouseLeave={() => setShowPopover(false)}
        className="text-cyan-400 hover:text-cyan-300 underline decoration-cyan-500/40 hover:decoration-cyan-400 cursor-pointer font-medium transition-colors px-1 rounded hover:bg-cyan-500/10"
      >
        {displayText}
      </span>

      {showPopover && citation && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-80 p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs text-slate-200 z-40 pointer-events-none animate-fade-in leading-relaxed">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-400 font-bold mb-1">
            <BookOpen className="w-3 h-3" />
            <span>CITATION REFERENCE</span>
          </div>
          <h5 className="font-semibold text-slate-100 mb-1">{citation.title}</h5>
          <p className="text-slate-400 text-[11px] mb-1">{citation.authors} ({citation.year})</p>
          {citation.venue && <p className="text-slate-500 text-[10px] italic">{citation.venue}</p>}
          {citation.url && (
            <div className="mt-2 flex items-center gap-1 text-[10px] text-cyan-400 font-mono">
              <span>View Source / PDF</span>
              <ExternalLink className="w-3 h-3" />
            </div>
          )}
        </div>
      )}
    </span>
  );
};

interface CitationListProps {
  citations: CitationType[];
}

export const CitationList: React.FC<CitationListProps> = ({ citations }) => {
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-slate-800/80 space-y-3">
      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
        References & Citations
      </h4>
      <div className="space-y-2 text-xs text-slate-400">
        {citations.map((c) => (
          <div key={c.id} className="p-2 rounded bg-slate-900/40 border border-slate-800/60 flex items-start gap-3">
            <div className="flex-1">
              <span className="font-semibold text-slate-200">{c.authors} ({c.year}). </span>
              <span className="italic text-slate-300">"{c.title}". </span>
              {c.venue && <span className="text-slate-400">{c.venue}.</span>}
            </div>
            {c.url && (
              <a
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:text-cyan-300 text-xs font-mono flex items-center gap-1 flex-shrink-0"
              >
                <span>PDF</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
