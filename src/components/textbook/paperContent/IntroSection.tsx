import React from 'react';
import { SectionContainer } from '../SectionContainer';
import { TextSection } from '../../../types/textbook';
import { CITATIONS_DATA } from '../../../data/citationsData';

export const introSectionData: TextSection = {
  id: 'intro',
  number: '1',
  title: 'Introduction & Executive Summary',
  subtitle: 'Transformer intermediate representations concentrate into an explicit, verbalizable Global Workspace prior to motor output generation.',
  authors: ['Wes Gurnee', 'Nicholas Sofroniew', 'Jack Lindsey', 'Anthropic Interpretability Team'],
  contentBlocks: [
    {
      id: 'intro-p1',
      type: 'paragraph',
      text: 'A fundamental open question in mechanistic interpretability is whether Transformer language models process information in a purely distributed, uninterpretable fashion, or whether intermediate activations compress into centralized, human-interpretable reasoning states. In this work [cite:gurnee2026], we demonstrate that intermediate hidden states across middle-to-late layers (specifically $\\ell \\in [38, 92]$) form an explicit, low-dimensional, verbalizable [term:global_workspace|Global Workspace].',
    },
    {
      id: 'intro-callout-1',
      type: 'callout',
      text: '**Central Paper Thesis:** Rather than computing token outputs through obscure high-dimensional projections, language models pass active concepts through a centralized workspace bottleneck. Within this workspace, thoughts are broadcast across attention heads, undergo non-linear ignition, and are subsequently decoded into motor token probabilities [cite:baars1988].',
    },
    {
      id: 'intro-h2-key-findings',
      type: 'heading',
      headingLevel: 2,
      text: 'Summary of Key Empirical Findings',
    },
    {
      id: 'intro-p2',
      type: 'paragraph',
      text: 'Our comprehensive interpretability suite reveals five core properties governing the verbalizable workspace:',
    },
    {
      id: 'intro-quote-findings',
      type: 'quote',
      text: '1. **Layer Localization:** Verbalizable concept representations exist primarily within middle-to-late transformer layers ($38 \\le \\ell \\le 92$), flanked by [term:sensory_layers|sensory feature extraction] (L0–L37) and [term:motor_layers|motor verbalization] (L93–L100).\n\n2. **Direct Linear Readout:** The [term:j_lens|Jacobian Logit Lens] $J_\\ell = \\frac{\\partial h_{\\text{final}}}{\\partial h_\\ell}$ directly extracts active internal thoughts into vocabulary space.\n\n3. **Heavy-Tailed Ignition:** Concept activation displays sharp [term:excess_kurtosis|excess kurtosis] ($\\kappa > 3$), signaling non-linear ignition thresholds under input ambiguity shifts.\n\n4. **Capacity Limit:** The workspace exhibits an explicit [term:capacity_limit|capacity limit] of $\\sim 25$ simultaneous verbalizable concept vectors.\n\n5. **Safety & Auditing:** Workspace inspection reveals internal [term:eval_awareness|evaluation-awareness] and [term:monologue_audit|introspective monologue] during complex alignment audits.',
    },
    {
      id: 'intro-h2-math-overview',
      type: 'heading',
      headingLevel: 2,
      text: 'Mathematical Formulation of Workspace Readout',
    },
    {
      id: 'intro-p3',
      type: 'paragraph',
      text: 'Let $h_\\ell \\in \\mathbb{R}^d$ represent the hidden state vector at layer $\\ell$ in the [term:residual_stream|residual stream]. In standard model architectures, output logits are generated at the final layer $\\ell = L$ via the [term:unembedding_matrix|un-embedding matrix] $W_U$ [fn:1|Layer index notation assumes a 100-layer reference model (Claude 3.5 Sonnet class architecture).]:',
    },
    {
      id: 'intro-math-1',
      type: 'math',
      formula: {
        id: 'eq-logits-final',
        latex: '\\text{Logits} = W_U \\cdot \\text{LayerNorm}(h_{\\text{final}})',
        displayMode: true,
        label: '(Eq. 1)',
        description: 'Standard final layer un-embedding projection mapping residual state to vocabulary logits.',
      },
    },
    {
      id: 'intro-p4',
      type: 'paragraph',
      text: 'By analyzing the transformation mapping intermediate states $h_\\ell$ to $h_{\\text{final}}$, we establish that workspace directions map linearly onto vocabulary tokens, enabling continuous auditing of model internal monologue.',
    },
    {
      id: 'intro-widget-1',
      type: 'interactive_widget_embed',
      widgetId: 'j_lens',
      text: 'Launch the **J-Lens Slice Explorer** to visualize intermediate layer activations projected directly into vocabulary logit distributions in real time.',
    },
  ],
  deepDives: [
    {
      id: 'deepdive-intro-gwt',
      title: 'Cognitive Origins of Global Workspace Theory (GWT)',
      summary: 'Comparing Baars (1988) cognitive GWT with Transformer residual stream dynamics.',
      category: 'philosophical_implications',
      fullContentMarkdown: 'Global Workspace Theory (GWT) was originally proposed by cognitive psychologist Bernard Baars in 1988 as a architectural framework for human consciousness. GWT posits that the brain consists of numerous specialized, parallel, subconscious processing modules (sensory input, motor control, memory retrieval) that communicate through a centralized, limited-capacity "global workspace". Information entering this workspace is "broadcast" back to all specialized modules, enabling multimodal integration.\n\nIn Transformer language models, we observe a strikingly analogous architecture: lower layers (L0–L37) act as specialized sensory feature extractors, while middle layers (L38–L92) form a unified, low-rank linear subspace in the [term:residual_stream|residual stream]. Perturbations in this subspace propagate globally across downstream attention heads and FFN blocks.',
      mathFormulas: [
        {
          id: 'eq-gwt-broadcast',
          latex: '\\text{GW}(h) = \\text{Softmax}(W_U \\cdot J_\\ell h_\\ell)',
          displayMode: true,
          label: '(GWT Readout)',
          description: 'Global workspace state broadcast transformation across intermediate layers.',
        },
      ],
    },
  ],
  footnotes: [
    {
      id: 1,
      text: 'Layer index notation assumes a 100-layer reference model (e.g., Claude 3.5 Sonnet class architecture) with hidden dimension $d = 8192$.',
      referenceCount: 1,
    },
  ],
  citations: [CITATIONS_DATA.gurnee2026, CITATIONS_DATA.baars1988],
};

export const IntroSection: React.FC<{ onOpenWidget?: (widgetId: string) => void }> = ({
  onOpenWidget,
}) => {
  return <SectionContainer section={introSectionData} onOpenWidget={onOpenWidget} />;
};
