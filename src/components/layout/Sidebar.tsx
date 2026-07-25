import React from 'react';
import { SectionKey, TOCItem } from '../../types/textbook';
import { Bookmark, Sparkles, ChevronRight, Sliders } from 'lucide-react';

export const PAPER_TOC: TOCItem[] = [
  {
    id: 'intro',
    sectionNumber: '1',
    title: 'Introduction & Executive Summary',
    relatedWidgetId: 'j_lens',
  },
  {
    id: 'methods',
    sectionNumber: '2',
    title: 'Methods: Linear Projections & Logit Lens',
    subsections: [
      { id: 'sec-2-1', title: 'Residual Stream Transformation' },
      { id: 'sec-2-2', title: 'Jacobian Projections' },
    ],
    relatedWidgetId: 'jacobian_pipeline',
  },
  {
    id: 'global_workspace',
    sectionNumber: '3',
    title: 'The Global Workspace (L38–L92)',
    subsections: [
      { id: 'sec-3-1', title: 'Workspace Bottleneck & Dimensionality' },
      { id: 'sec-3-2', title: 'Kurtosis & Distributional Ignition' },
    ],
    relatedWidgetId: 'j_space_capacity',
  },
  {
    id: 'structure_supports_function',
    sectionNumber: '4',
    title: 'Structure Supports Function',
    subsections: [
      { id: 'sec-4-1', title: 'CKA Layer Similarity' },
      { id: 'sec-4-2', title: 'Concept Vector Injections' },
    ],
    relatedWidgetId: 'layer_ignition',
  },
  {
    id: 'alignment_auditing',
    sectionNumber: '5',
    title: 'Alignment Auditing & Introspection',
    subsections: [
      { id: 'sec-5-1', title: 'Honeypot Blackmail Evaluation' },
      { id: 'sec-5-2', title: 'Eval-Awareness Ablation' },
    ],
    relatedWidgetId: 'alignment_audit',
  },
  {
    id: 'discussion',
    sectionNumber: '6',
    title: 'Discussion & Future Directions',
  },
];

interface SidebarProps {
  activeSection: SectionKey;
  onSelectSection: (sectionId: SectionKey) => void;
  onOpenWidget?: (widgetId: string) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  onOpenWidget,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const content = (
    <aside className="w-72 flex-shrink-0 bg-slate-900/60 border-r border-slate-800/80 p-4 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
      <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-slate-800">
        <Bookmark className="w-4 h-4 text-indigo-400" />
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Table of Contents
        </h2>
      </div>

      <nav className="space-y-1">
        {PAPER_TOC.map((item) => {
          const isActive = activeSection === item.id;

          return (
            <div key={item.id} className="space-y-1">
              <button
                onClick={() => {
                  onSelectSection(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full text-left flex items-start space-x-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-all group ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-mono font-bold ${
                    isActive
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-200'
                  }`}
                >
                  {item.sectionNumber}
                </span>
                <span className="flex-1 leading-tight">{item.title}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />}
              </button>

              {/* Related Playground Widget Quick-Link */}
              {item.relatedWidgetId && onOpenWidget && (
                <div className="pl-8 pr-2">
                  <button
                    onClick={() => {
                      onOpenWidget(item.relatedWidgetId!);
                      if (onCloseMobile) onCloseMobile();
                    }}
                    className="w-full flex items-center justify-between text-[11px] text-amber-400/80 hover:text-amber-300 bg-amber-500/5 hover:bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20 transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sliders className="w-3 h-3 text-amber-400" />
                      <span>Interactive Widget</span>
                    </span>
                    <Sparkles className="w-2.5 h-2.5" />
                  </button>
                </div>
              )}

              {/* Subsections List */}
              {item.subsections && (
                <div className="pl-8 space-y-1 pt-0.5">
                  {item.subsections.map((sub) => (
                    <div
                      key={sub.id}
                      className="text-[11px] text-slate-400 hover:text-slate-200 py-1 px-2 rounded hover:bg-slate-800/40 cursor-pointer flex items-center gap-1.5"
                      onClick={() => {
                        onSelectSection(item.id);
                        if (onCloseMobile) onCloseMobile();
                      }}
                    >
                      <span className="w-1 h-1 rounded-full bg-slate-600" />
                      <span>{sub.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block">{content}</div>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-full bg-slate-900 h-full shadow-2xl overflow-y-auto">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
