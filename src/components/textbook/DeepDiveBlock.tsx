import React, { useState } from 'react';
import { DeepDiveBlock as DeepDiveType } from '../../types/textbook';
import { FormattedText } from './FormattedText';
import { KatexMath } from './KatexMath';
import { ChevronDown, ChevronUp, Code, BookOpen, Microscope, Sparkles } from 'lucide-react';

const CATEGORY_STYLES = {
  math_derivation: {
    label: 'Math Derivation',
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-300',
    border: 'border-cyan-500/30',
    icon: Code,
  },
  experimental_setup: {
    label: 'Experimental Setup',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-300',
    border: 'border-emerald-500/30',
    icon: Microscope,
  },
  philosophical_implications: {
    label: 'Philosophical',
    bg: 'bg-purple-500/10',
    text: 'text-purple-300',
    border: 'border-purple-500/30',
    icon: BookOpen,
  },
  extended_data: {
    label: 'Extended Data',
    bg: 'bg-amber-500/10',
    text: 'text-amber-300',
    border: 'border-amber-500/30',
    icon: Sparkles,
  },
};

interface DeepDiveBlockProps {
  block: DeepDiveType;
  defaultExpanded?: boolean;
}

export const DeepDiveBlockComponent: React.FC<DeepDiveBlockProps> = ({
  block,
  defaultExpanded = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultExpanded);
  const style = CATEGORY_STYLES[block.category] || CATEGORY_STYLES.math_derivation;
  const CategoryIcon = style.icon;

  return (
    <div className="my-6 rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden transition-all shadow-md">
      {/* Accordion Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-800/50 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
      >
        <div className="flex items-center space-x-3 min-w-0">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border ${style.bg} ${style.text} ${style.border}`}
          >
            <CategoryIcon className="w-3.5 h-3.5" />
            <span>{style.label}</span>
          </span>
          <h4 className="text-sm font-semibold text-slate-100 truncate">{block.title}</h4>
        </div>
        <div className="flex items-center space-x-2 text-slate-400 text-xs font-mono flex-shrink-0 ml-2">
          <span>{isOpen ? 'Hide Deep Dive' : 'Expand Deep Dive'}</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-indigo-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </div>
      </button>

      {/* Summary Line */}
      <div className="px-4 pb-3 text-xs text-slate-400 leading-snug border-b border-slate-800/40">
        <FormattedText text={block.summary} />
      </div>

      {/* Collapsible Content */}
      {isOpen && (
        <div className="p-4 bg-slate-950/60 text-xs text-slate-300 space-y-4 leading-relaxed border-t border-slate-800/60 animate-fade-in">
          <FormattedText text={block.fullContentMarkdown} />

          {/* Additional Math Formulas if defined */}
          {block.mathFormulas && block.mathFormulas.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-800/50 space-y-3">
              <h5 className="text-[11px] font-mono font-bold uppercase text-slate-400">
                Key Equations in this Deep Dive
              </h5>
              <div className="space-y-2">
                {block.mathFormulas.map((formula) => (
                  <div
                    key={formula.id}
                    className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex-1 overflow-x-auto">
                      <KatexMath math={formula.latex} block={formula.displayMode} />
                    </div>
                    {formula.label && (
                      <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 self-start sm:self-center">
                        {formula.label}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
