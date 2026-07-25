import React, { useState, useEffect } from 'react';
import { SectionKey } from '../../types/textbook';
import { IntroSection } from './paperContent/IntroSection';
import { MethodsSection } from './paperContent/MethodsSection';
import { GlobalWorkspaceSection } from './paperContent/GlobalWorkspaceSection';
import { StructureSection } from './paperContent/StructureSection';
import { AlignmentSection } from './paperContent/AlignmentSection';
import { DiscussionSection } from './paperContent/DiscussionSection';
import { FormattedText } from './FormattedText';
import { Sparkles, FileText, ExternalLink, BookOpen, ChevronRight, Layers } from 'lucide-react';

interface TextbookContainerProps {
  activeSection: SectionKey;
  onSelectSection: (sectionKey: SectionKey) => void;
  onOpenWidget?: (widgetId: string) => void;
}

export const SECTION_LIST: Array<{ key: SectionKey; num: string; title: string }> = [
  { key: 'intro', num: '1', title: 'Introduction' },
  { key: 'methods', num: '2', title: 'Methods' },
  { key: 'global_workspace', num: '3', title: 'Global Workspace' },
  { key: 'structure_supports_function', num: '4', title: 'Structure & Function' },
  { key: 'alignment_auditing', num: '5', title: 'Alignment Auditing' },
  { key: 'discussion', num: '6', title: 'Discussion' },
];

export const TextbookContainer: React.FC<TextbookContainerProps> = ({
  activeSection,
  onSelectSection,
  onOpenWidget,
}) => {
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [showAbstractModal, setShowAbstractModal] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
      setReadingProgress(Math.min(100, Math.max(0, progress)));
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'intro':
        return <IntroSection onOpenWidget={onOpenWidget} />;
      case 'methods':
        return <MethodsSection onOpenWidget={onOpenWidget} />;
      case 'global_workspace':
        return <GlobalWorkspaceSection onOpenWidget={onOpenWidget} />;
      case 'structure_supports_function':
        return <StructureSection onOpenWidget={onOpenWidget} />;
      case 'alignment_auditing':
        return <AlignmentSection onOpenWidget={onOpenWidget} />;
      case 'discussion':
        return <DiscussionSection onOpenWidget={onOpenWidget} />;
      default:
        return <IntroSection onOpenWidget={onOpenWidget} />;
    }
  };

  return (
    <div className="space-y-8 relative">
      {/* Top Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 z-50 transition-all duration-150 shadow-sm"
        style={{ width: `${readingProgress}%` }}
      />

      {/* Paper Metadata Header Hero */}
      <div className="space-y-5 border-b border-slate-800 pb-8 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>ANTHROPIC RESEARCH PAPER • INTERACTIVE VERBATIM TEXTBOOK</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <a
              href="https://arxiv.org/abs/2607.00000"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>ArXiv:2607.00000</span>
              <ExternalLink className="w-3 h-3 ml-0.5" />
            </a>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-100 tracking-tight leading-tight">
          Verbalizable Representations Form a Global Workspace in Language Models
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-slate-400 pt-1">
          <div>
            <p className="text-slate-200 font-medium">Wes Gurnee, Nicholas Sofroniew, Jack Lindsey et al.</p>
            <p className="text-slate-500">Anthropic Interpretability Team • Published July 2026</p>
          </div>

          <button
            onClick={() => setShowAbstractModal(!showAbstractModal)}
            className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-sans text-xs font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-500/30 transition-all self-start sm:self-auto"
          >
            <BookOpen className="w-4 h-4" />
            <span>{showAbstractModal ? 'Hide Abstract' : 'View Full Abstract'}</span>
          </button>
        </div>

        {/* Full Abstract Collapsible Box */}
        {showAbstractModal && (
          <div className="p-4 rounded-xl bg-slate-950/80 border border-indigo-500/30 text-xs text-slate-300 leading-relaxed space-y-2 animate-fade-in">
            <h4 className="font-mono text-indigo-400 font-bold uppercase text-[11px]">
              Paper Abstract
            </h4>
            <p>
              <FormattedText text="In Transformer language models, intermediate representations pass through a high-dimensional residual stream vector space $h_\\ell \\in \\mathbb{R}^d$. We present empirical evidence that intermediate layers $\\ell \\in [38, 92]$ form an explicit, low-dimensional, verbalizable Global Workspace where latent thoughts are broadcast across attention heads. Using the Jacobian Logit Lens $J_\\ell = \\frac{\\partial h_{\\text{final}}}{\\partial h_\\ell}$, we measure the direct linear projection of representations onto output vocabulary space. During concept ignition, logit rank distributions exhibit heavy-tailed excess kurtosis $\\kappa > 3$. Furthermore, we demonstrate that the workspace operates under a strict capacity constraint of $\\sim 25$ simultaneous concept vectors and can be inspected in real time for safety alignment auditing." />
            </p>
          </div>
        )}

        {/* Quick Section Navigation Bar */}
        <div className="pt-2">
          <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Layers className="w-3 h-3 text-indigo-400" />
            <span>Paper Navigation Bar</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {SECTION_LIST.map((sec) => {
              const isActive = activeSection === sec.key;
              return (
                <button
                  key={sec.key}
                  onClick={() => onSelectSection(sec.key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all text-left truncate border ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500 shadow-sm'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold flex-shrink-0 ${
                      isActive ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {sec.num}
                  </span>
                  <span className="truncate">{sec.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Section Content Area */}
      <main className="min-w-0">
        {renderActiveSection()}
      </main>

      {/* Section Bottom Navigation Footer */}
      <div className="flex items-center justify-between pt-8 border-t border-slate-800">
        {SECTION_LIST.findIndex((s) => s.key === activeSection) > 0 && (
          <button
            onClick={() => {
              const currIdx = SECTION_LIST.findIndex((s) => s.key === activeSection);
              if (currIdx > 0) onSelectSection(SECTION_LIST[currIdx - 1].key);
            }}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-lg border border-slate-800 transition-all"
          >
            <span>← Previous Section</span>
          </button>
        )}
        <div className="flex-1" />
        {SECTION_LIST.findIndex((s) => s.key === activeSection) < SECTION_LIST.length - 1 && (
          <button
            onClick={() => {
              const currIdx = SECTION_LIST.findIndex((s) => s.key === activeSection);
              if (currIdx < SECTION_LIST.length - 1) onSelectSection(SECTION_LIST[currIdx + 1].key);
            }}
            className="flex items-center gap-2 text-xs font-semibold text-indigo-300 hover:text-indigo-200 bg-indigo-600/20 hover:bg-indigo-600/30 px-4 py-2 rounded-lg border border-indigo-500/30 transition-all"
          >
            <span>Next Section →</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
