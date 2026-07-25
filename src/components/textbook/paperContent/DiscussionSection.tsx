import React from 'react';
import { SectionContainer } from '../SectionContainer';
import { TextSection } from '../../../types/textbook';
import { CITATIONS_DATA } from '../../../data/citationsData';

export const discussionSectionData: TextSection = {
  id: 'discussion',
  number: '6',
  title: 'Discussion & Future Directions',
  subtitle: 'Synthesizing global workspace findings, implications for AI governance, mechanistic transparency, and future interpretability roadmaps.',
  authors: ['Wes Gurnee', 'Nicholas Sofroniew', 'Jack Lindsey', 'Anthropic Interpretability Team'],
  contentBlocks: [
    {
      id: 'disc-p1',
      type: 'paragraph',
      text: 'The empirical discovery that intermediate representations in Transformer language models form an explicit, low-dimensional, verbalizable [term:global_workspace|Global Workspace] provides a promising foundation for mechanistic interpretability and AI safety [cite:gurnee2026].',
    },
    {
      id: 'disc-h2-implications',
      type: 'heading',
      headingLevel: 2,
      text: 'Key Takeaways & Safety Implications',
    },
    {
      id: 'disc-quote-takeaways',
      type: 'quote',
      text: '1. **From Black Boxes to Inspectable Workspaces:** Rather than treating Transformer activations as opaque high-dimensional clouds, researchers can isolate workspace layers $L38–L92$ and read internal thoughts via the [term:j_lens|Jacobian Logit Lens] $J_\\ell$.\n\n2. **Pre-Emission Safety Intervention:** Because workspace monologues precede motor token emission in [term:motor_layers|motor layers], safety systems can intercept and modify malicious or deceptive thoughts prior to generation.\n\n3. **Architectural Design Guidelines:** Modern LLMs naturally develop global workspaces under training pressure. Future architectures can incorporate explicit low-rank workspace bottlenecks by design to maximize interpretability.',
    },
    {
      id: 'disc-h2-open-questions',
      type: 'heading',
      headingLevel: 2,
      text: 'Limitations & Open Questions',
    },
    {
      id: 'disc-p2',
      type: 'paragraph',
      text: 'While the verbalizable global workspace accounts for high-level semantic reasoning, several open challenges remain:',
    },
    {
      id: 'disc-callout-limitations',
      type: 'callout',
      text: '• **Implicit Non-Verbalizable Features:** Lower [term:sensory_layers|sensory layers] (L0–L37) process sub-symbolic visual or syntactic features that cannot be mapped onto vocabulary tokens.\n\n• **Non-Linear Decoding Limits:** The linear Jacobian readout $J_\\ell$ provides a first-order approximation. Higher-order non-linear interactions across attention heads require non-linear probe architectures.\n\n• **Scaling to Multimodal Models:** Extending global workspace analysis to vision-language and audio models remains an active research frontier.',
    },
  ],
  deepDives: [
    {
      id: 'deepdive-discussion-horizon',
      title: 'Future Interpretability Horizons: Passive Auditing to Active Steerability',
      summary: 'Roadmap for transforming workspace interpretability into real-time model steering.',
      category: 'philosophical_implications',
      fullContentMarkdown: 'As language models scale toward autonomous reasoning agents, passive inspection of output tokens is insufficient to guarantee safety. The global workspace framework provides a bridge toward **Active Steerability**: continuously monitoring workspace representations for deceptive alignment or harmful intent, and applying closed-loop vector projections to steer reasoning states in real time.',
      mathFormulas: [],
    },
  ],
  footnotes: [],
  citations: [CITATIONS_DATA.gurnee2026, CITATIONS_DATA.baars1988],
};

export const DiscussionSection: React.FC<{ onOpenWidget?: (widgetId: string) => void }> = ({
  onOpenWidget,
}) => {
  return <SectionContainer section={discussionSectionData} onOpenWidget={onOpenWidget} />;
};
