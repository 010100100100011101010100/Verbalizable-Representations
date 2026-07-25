import React from 'react';
import { TextSection } from '../../types/textbook';
import { FormattedText } from './FormattedText';
import { KatexMath } from './KatexMath';
import { DeepDiveBlockComponent } from './DeepDiveBlock';
import { FootnotePanel } from './Footnote';
import { CitationList } from './Citation';
import { Clock, Sliders, Sparkles, BookOpen } from 'lucide-react';

interface SectionContainerProps {
  section: TextSection;
  onOpenWidget?: (widgetId: string) => void;
}

export const SectionContainer: React.FC<SectionContainerProps> = ({
  section,
  onOpenWidget,
}) => {
  // Estimate reading time (~200 words per minute)
  const totalWords = section.contentBlocks.reduce((acc, b) => {
    return acc + (b.text ? b.text.split(/\s+/).length : 0);
  }, 0);
  const readingTimeMin = Math.max(1, Math.ceil(totalWords / 200));

  return (
    <article className="space-y-8 animate-fade-in text-slate-300 text-sm leading-relaxed max-w-4xl mx-auto">
      {/* Section Header */}
      <header className="space-y-3 border-b border-slate-800 pb-6">
        <div className="flex items-center justify-between text-xs font-mono text-indigo-400">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 font-bold">
              SECTION {section.number}
            </span>
            <span>ANTHROPIC RESEARCH PAPER</span>
          </div>
          <div className="flex items-center gap-1 text-slate-500">
            <Clock className="w-3.5 h-3.5" />
            <span>{readingTimeMin} min read</span>
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
          {section.title}
        </h2>

        {section.subtitle && (
          <p className="text-base text-slate-400 font-normal leading-normal">
            {section.subtitle}
          </p>
        )}

        {section.authors && section.authors.length > 0 && (
          <p className="text-xs text-slate-500 font-mono">
            Authors: {section.authors.join(', ')}
          </p>
        )}
      </header>

      {/* Content Blocks */}
      <div className="space-y-6">
        {section.contentBlocks.map((block) => {
          switch (block.type) {
            case 'paragraph':
              return (
                <p key={block.id} className="text-slate-300 leading-relaxed text-sm sm:text-base">
                  <FormattedText text={block.text || ''} />
                </p>
              );

            case 'heading': {
              const Level = block.headingLevel === 1 ? 'h2' : block.headingLevel === 3 ? 'h4' : 'h3';
              const sizeClasses =
                block.headingLevel === 1
                  ? 'text-xl font-bold text-slate-100 mt-8 mb-4'
                  : block.headingLevel === 3
                  ? 'text-base font-semibold text-slate-200 mt-4 mb-2'
                  : 'text-lg font-bold text-slate-100 mt-6 mb-3';

              return (
                <Level key={block.id} className={`${sizeClasses} flex items-center gap-2 border-b border-slate-800/40 pb-2`}>
                  <BookOpen className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                  <span><FormattedText text={block.text || ''} /></span>
                </Level>
              );
            }

            case 'math':
              return (
                <div
                  key={block.id}
                  className="my-6 p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-inner flex flex-col items-center justify-center space-y-2 overflow-x-auto"
                >
                  {block.formula && (
                    <KatexMath math={block.formula.latex} block={true} />
                  )}
                  {block.formula?.label && (
                    <div className="self-end text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                      {block.formula.label}
                    </div>
                  )}
                  {block.formula?.description && (
                    <div className="text-xs text-slate-400 text-center font-sans mt-1">
                      <FormattedText text={block.formula.description} />
                    </div>
                  )}
                </div>
              );

            case 'figure':
              return (
                <figure
                  key={block.id}
                  className="my-6 rounded-xl overflow-hidden bg-slate-900 border border-slate-800 p-4 space-y-3"
                >
                  {block.figureUrl && (
                    <img
                      src={block.figureUrl}
                      alt={block.figureAlt || block.figureCaption || 'Paper Figure'}
                      className="rounded-lg w-full max-h-96 object-contain bg-slate-950 p-2 border border-slate-800"
                    />
                  )}
                  {block.figureCaption && (
                    <figcaption className="text-xs text-slate-400 text-center font-mono leading-relaxed px-2">
                      <FormattedText text={block.figureCaption} />
                    </figcaption>
                  )}
                </figure>
              );

            case 'interactive_widget_embed':
              return (
                <div
                  key={block.id}
                  className="my-6 p-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-purple-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-300 font-mono">
                      <Sliders className="w-4 h-4 text-amber-400" />
                      <span>INTERACTIVE PLAYGROUND WIDGET AVAILABLE</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      <FormattedText text={block.text || 'Explore live interactive vector projections and parameters in the Playground tab.'} />
                    </p>
                  </div>
                  {block.widgetId && onOpenWidget && (
                    <button
                      onClick={() => onOpenWidget(block.widgetId!)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-all shadow-md flex-shrink-0"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Launch Widget</span>
                    </button>
                  )}
                </div>
              );

            case 'quote':
              return (
                <blockquote
                  key={block.id}
                  className="my-6 border-l-4 border-indigo-500 pl-4 py-3 bg-indigo-500/5 rounded-r-lg text-slate-200 italic font-serif leading-relaxed text-sm"
                >
                  <FormattedText text={block.text || ''} />
                </blockquote>
              );

            case 'callout':
              return (
                <div
                  key={block.id}
                  className="my-6 p-4 rounded-xl bg-slate-900/80 border border-slate-700/60 text-slate-200 space-y-2 shadow-sm"
                >
                  <FormattedText text={block.text || ''} />
                </div>
              );

            default:
              return null;
          }
        })}
      </div>

      {/* Deep Dive Accordions */}
      {section.deepDives && section.deepDives.length > 0 && (
        <div className="mt-10 pt-6 border-t border-slate-800/80 space-y-4">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            Technical & Empirical Deep Dives
          </h3>
          {section.deepDives.map((dd) => (
            <DeepDiveBlockComponent key={dd.id} block={dd} />
          ))}
        </div>
      )}

      {/* Footnotes Panel */}
      <FootnotePanel footnotes={section.footnotes} />

      {/* Citations Bibliography */}
      <CitationList citations={section.citations} />
    </article>
  );
};
