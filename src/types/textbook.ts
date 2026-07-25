export type SectionKey = 
  | 'intro'
  | 'methods'
  | 'global_workspace'
  | 'structure_supports_function'
  | 'alignment_auditing'
  | 'discussion';

export interface MathFormula {
  id: string;
  latex: string;
  displayMode: boolean; // true = block equation ($$), false = inline ($)
  label?: string; // e.g. "(Eq. 3)"
  description?: string;
}

export interface Footnote {
  id: number;
  text: string;
  referenceCount: number;
}

export interface Citation {
  id: string; // e.g., "gurnee2026", "baars1988"
  authors: string;
  year: number;
  title: string;
  venue?: string;
  url?: string;
}

export interface DeepDiveBlock {
  id: string;
  title: string;
  summary: string;
  fullContentMarkdown: string;
  category: 'math_derivation' | 'experimental_setup' | 'philosophical_implications' | 'extended_data';
  mathFormulas?: MathFormula[];
}

export type ContentBlockType = 
  | 'paragraph' 
  | 'heading' 
  | 'math' 
  | 'figure' 
  | 'interactive_widget_embed' 
  | 'quote' 
  | 'callout';

export interface TermTriggerRef {
  termId: string;
  startChar: number;
  endChar: number;
}

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  text?: string;
  headingLevel?: 1 | 2 | 3 | 4;
  formula?: MathFormula;
  figureUrl?: string;
  figureCaption?: string;
  figureAlt?: string;
  widgetId?: string;
  termTriggers?: TermTriggerRef[];
}

export interface TextSection {
  id: SectionKey;
  number: string; // e.g., "1", "2.1"
  title: string;
  subtitle?: string;
  authors?: string[];
  contentBlocks: ContentBlock[];
  deepDives: DeepDiveBlock[];
  footnotes: Footnote[];
  citations: Citation[];
}

export interface PaperMetaData {
  title: string;
  authors: string[];
  affiliations: string[];
  publishDate: string;
  abstract: string;
  arxivId: string;
  pdfUrl: string;
  anthropicUrl: string;
}

export interface TOCItem {
  id: SectionKey;
  sectionNumber: string;
  title: string;
  subsections?: Array<{ id: string; title: string }>;
  relatedWidgetId?: string;
}
