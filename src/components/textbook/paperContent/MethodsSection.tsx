import React from 'react';
import { SectionContainer } from '../SectionContainer';
import { TextSection } from '../../../types/textbook';
import { CITATIONS_DATA } from '../../../data/citationsData';

export const methodsSectionData: TextSection = {
  id: 'methods',
  number: '2',
  title: 'Methods: Linear Projections & Logit Lens',
  subtitle: 'Mathematical framework for extracting verbalizable concepts from intermediate hidden states via Jacobian linear gradient projections.',
  authors: ['Wes Gurnee', 'Nicholas Sofroniew', 'Jack Lindsey', 'Anthropic Interpretability Team'],
  contentBlocks: [
    {
      id: 'methods-p1',
      type: 'paragraph',
      text: 'To probe internal representations across Transformer layers, we build upon the linear representation hypothesis [cite:gurnee2026]. The [term:residual_stream|residual stream] state $h_\\ell \\in \\mathbb{R}^d$ updates sequentially across layers through attention and feed-forward contributions:',
    },
    {
      id: 'methods-math-residual',
      type: 'math',
      formula: {
        id: 'eq-residual-stream',
        latex: 'h_{\\ell+1} = h_\\ell + \\text{Attn}_\\ell(h_\\ell) + \\text{FFN}_\\ell(h_\\ell)',
        displayMode: true,
        label: '(Eq. 2)',
        description: 'Sequential residual stream state accumulation across layer blocks.',
      },
    },
    {
      id: 'methods-h2-logit-lens',
      type: 'heading',
      headingLevel: 2,
      text: 'Standard Logit Lens vs. Jacobian Logit Lens',
    },
    {
      id: 'methods-p2',
      type: 'paragraph',
      text: 'The standard [term:logit_lens|Logit Lens] [cite:nostalgebraist2020] projects intermediate state $h_\\ell$ directly onto the vocabulary using the [term:unembedding_matrix|un-embedding matrix] $W_U$ [fn:2|Standard Logit Lens applies $W_U$ directly to $h_\\ell$, ignoring cumulative non-linear transformations in downstream layers.]:',
    },
    {
      id: 'methods-math-logit-lens',
      type: 'math',
      formula: {
        id: 'eq-std-logit-lens',
        latex: '\\text{lens}(h_\\ell) = \\text{softmax}(W_U \\cdot \\text{LayerNorm}(h_\\ell))',
        displayMode: true,
        label: '(Eq. 3)',
        description: 'Standard Logit Lens direct vocabulary un-embedding projection.',
      },
    },
    {
      id: 'methods-p3',
      type: 'paragraph',
      text: 'While effective for late layers, the standard Logit Lens fails in middle layers because it ignores non-linear transformations in subsequent blocks $\\ell+1, \\dots, L$. To capture true downstream causal gradient flow, we define the [term:j_lens|Jacobian Logit Lens] operator $J_\\ell$ as the total partial derivative of final layer state with respect to layer $\\ell$:',
    },
    {
      id: 'methods-math-jacobian',
      type: 'math',
      formula: {
        id: 'eq-jacobian-matrix',
        latex: 'J_\\ell = \\frac{\\partial h_{\\text{final}}}{\\partial h_\\ell} \\in \\mathbb{R}^{d \\times d}',
        displayMode: true,
        label: '(Eq. 4)',
        description: 'Jacobian transformation matrix capturing cumulative gradient sensitivity across intermediate layers.',
      },
    },
    {
      id: 'methods-h2-linear-grad',
      type: 'heading',
      headingLevel: 2,
      text: 'First-Order Linear Gradient Readout & Directional Projections',
    },
    {
      id: 'methods-p4',
      type: 'paragraph',
      text: 'Using $J_\\ell$, any perturbation vector $\\Delta h_\\ell$ in layer $\\ell$ maps to a first-order change in final vocabulary logits:',
    },
    {
      id: 'methods-math-grad-readout',
      type: 'math',
      formula: {
        id: 'eq-grad-readout',
        latex: '\\Delta \\text{Logits} \\approx W_U \\cdot J_\\ell \\cdot \\Delta h_\\ell',
        displayMode: true,
        label: '(Eq. 5)',
        description: 'Linear first-order logit perturbation readout.',
      },
    },
    {
      id: 'methods-p5',
      type: 'paragraph',
      text: 'To quantify alignment between a target concept direction $v \\in \\mathbb{R}^d$ and output token $t$, we compute the directional cosine similarity:',
    },
    {
      id: 'methods-math-cosine-sim',
      type: 'math',
      formula: {
        id: 'eq-cosine-sim',
        latex: '\\cos(\\theta) = \\frac{\\langle J_\\ell v, W_U^{(t)} \\rangle}{\\|J_\\ell v\\|_2 \\|W_U^{(t)}\\|_2}',
        displayMode: true,
        label: '(Eq. 6)',
        description: 'Cosine similarity between Jacobian-transformed concept subvector and token un-embedding vector.',
      },
    },
    {
      id: 'methods-widget-2',
      type: 'interactive_widget_embed',
      widgetId: 'jacobian_pipeline',
      text: 'Explore the interactive **Jacobian Vector Projection Pipeline** to simulate subvector perturbations and observe direct logit shifts.',
    },
  ],
  deepDives: [
    {
      id: 'deepdive-methods-jacobian',
      title: 'Mathematical Derivation of J_ℓ via Chain Rule',
      summary: 'Computing total gradient flow across non-linear attention and FFN blocks.',
      category: 'math_derivation',
      fullContentMarkdown: 'To evaluate $J_\\ell = \\frac{\\partial h_{\\text{final}}}{\\partial h_\\ell}$, we expand the chain rule across sequential layer transformations $f_k(h_k) = h_{k+1}$:\n\n$$ J_\\ell = \\prod_{k=\\ell}^{L-1} \\left( I + \\frac{\\partial \\text{Attn}_k}{\\partial h_k} + \\frac{\\partial \\text{FFN}_k}{\\partial h_k} \\right) $$\n\nNotice that the identity matrix $I$ represents direct residual skip connections. In middle workspace layers, the operator $J_\\ell$ is dominated by low-rank singular values, reflecting the dimensionality restriction of the global workspace.',
      mathFormulas: [
        {
          id: 'eq-chain-rule-prod',
          latex: 'J_\\ell = \\prod_{k=\\ell}^{L-1} \\left( I + \\frac{\\partial \\text{Attn}_k}{\\partial h_k} + \\frac{\\partial \\text{FFN}_k}{\\partial h_k} \\right)',
          displayMode: true,
          label: '(Eq. 7)',
          description: 'Expansion of total Jacobian matrix through product of layer Jacobians.',
        },
      ],
    },
  ],
  footnotes: [
    {
      id: 2,
      text: 'Standard Logit Lens applies $W_U$ directly to $h_\\ell$, ignoring cumulative non-linear transformations in downstream layers, which introduces systematic projection errors in early/middle layers.',
      referenceCount: 1,
    },
  ],
  citations: [CITATIONS_DATA.nostalgebraist2020, CITATIONS_DATA.gurnee2026],
};

export const MethodsSection: React.FC<{ onOpenWidget?: (widgetId: string) => void }> = ({
  onOpenWidget,
}) => {
  return <SectionContainer section={methodsSectionData} onOpenWidget={onOpenWidget} />;
};
