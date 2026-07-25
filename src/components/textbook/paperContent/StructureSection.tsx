import React from 'react';
import { SectionContainer } from '../SectionContainer';
import { TextSection } from '../../../types/textbook';
import { CITATIONS_DATA } from '../../../data/citationsData';

export const structureSectionData: TextSection = {
  id: 'structure_supports_function',
  number: '4',
  title: 'Structure Supports Function',
  subtitle: 'Layer maps, Centered Kernel Alignment (CKA) geometry, and sharp concept ignition phase transitions.',
  authors: ['Wes Gurnee', 'Nicholas Sofroniew', 'Jack Lindsey', 'Anthropic Interpretability Team'],
  contentBlocks: [
    {
      id: 'struct-p1',
      type: 'paragraph',
      text: 'To understand how information flows through the network architecture, we examine the structural decomposition across layers. We establish a clear three-phase functional hierarchy [cite:gurnee2026]:',
    },
    {
      id: 'struct-quote-phases',
      type: 'quote',
      text: '• **Phase 1 — Sensory Feature Processing (Layers 0–37):** High-dimensional local feature extraction, syntactic parsing, and localized token representation building.\n\n• **Phase 2 — Global Workspace Integration (Layers 38–92):** Compression into low-rank verbalizable concepts, cross-attention broadcast, and introspective monologue calculation.\n\n• **Phase 3 — Motor Output & Verbalization (Layers 93–100):** Un-embedding projection, motor token synthesis, and final output vocabulary probability generation.',
    },
    {
      id: 'struct-h2-cka',
      type: 'heading',
      headingLevel: 2,
      text: 'Centered Kernel Alignment (CKA) Similarity Geometry',
    },
    {
      id: 'struct-p2',
      type: 'paragraph',
      text: 'We measure representational similarity across pairs of layers $(K, L)$ using [term:cka_similarity|Centered Kernel Alignment (CKA)] [cite:kornblith2019] [fn:4|Hilbert-Schmidt Independence Criterion uses centered Gram matrices $H = I - \\frac{1}{n}\\mathbf{1}\\mathbf{1}^T$.]:',
    },
    {
      id: 'struct-math-cka',
      type: 'math',
      formula: {
        id: 'eq-cka-formula',
        latex: '\\text{CKA}(K, L) = \\frac{\\text{HSIC}(K, L)}{\\sqrt{\\text{HSIC}(K, K) \\cdot \\text{HSIC}(L, L)}}',
        displayMode: true,
        label: '(Eq. 12)',
        description: 'Centered Kernel Alignment metric evaluating geometric representation similarity between layers.',
      },
    },
    {
      id: 'struct-p3',
      type: 'paragraph',
      text: 'The resulting $100 \\times 100$ CKA heatmap reveals a broad, high-similarity block spanning $L38$ to $L92$ (mean $\\text{CKA} > 0.88$), proving structural stability across the entire global workspace region.',
    },
    {
      id: 'struct-h2-ignition',
      type: 'heading',
      headingLevel: 2,
      text: 'Non-Linear Ignition Phase Transition Curves',
    },
    {
      id: 'struct-p4',
      type: 'paragraph',
      text: 'As input clarity is continuously modulated by an ambiguity parameter $\\alpha \\in [0, 1]$, concept activation in workspace layers exhibits a sharp sigmoidal phase transition curve rather than a linear scale:',
    },
    {
      id: 'struct-math-ignition',
      type: 'math',
      formula: {
        id: 'eq-ignition-curve',
        latex: 'I(\\alpha) = \\frac{1}{1 + e^{-k(\\alpha - \\alpha_0)}}',
        displayMode: true,
        label: '(Eq. 13)',
        description: 'Sigmoidal concept ignition phase transition curve as a function of ambiguity shift alpha.',
      },
    },
    {
      id: 'struct-h2-thought-injection',
      type: 'heading',
      headingLevel: 2,
      text: 'Introspective Thought Injection Dynamics',
    },
    {
      id: 'struct-p5',
      type: 'paragraph',
      text: 'Directly adding a synthetic concept subvector $v_{\\text{thought}}$ into intermediate activations $h_\\ell$ forces downstream motor layers to verbalize the injected concept:',
    },
    {
      id: 'struct-math-injection',
      type: 'math',
      formula: {
        id: 'eq-thought-injection',
        latex: 'h_\\ell \\leftarrow h_\\ell + \\gamma v_{\\text{thought}}',
        displayMode: true,
        label: '(Eq. 14)',
        description: 'Introspective thought injection steering residual stream activations.',
      },
    },
    {
      id: 'struct-widget-4',
      type: 'interactive_widget_embed',
      widgetId: 'layer_ignition',
      text: 'Interact with the **Layer Ignition & CKA Explorer** to inspect the CKA matrix heatmap and adjust alpha parameters.',
    },
  ],
  deepDives: [
    {
      id: 'deepdive-structure-cka',
      title: 'HSIC Matrix Computation & Feature Space Alignment',
      summary: 'Step-by-step matrix derivation for CKA computation using centered Gram matrices.',
      category: 'math_derivation',
      fullContentMarkdown: 'The [term:hsic_matrix|Hilbert-Schmidt Independence Criterion] (HSIC) evaluates cross-covariance between centered Gram matrices $K_{ij} = k(x_i, x_j)$ and $L_{ij} = l(y_i, y_j)$:\n\n$$ \\text{HSIC}(K, L) = \\frac{1}{(n-1)^2} \\text{Tr}(K H L H) $$\n\nwhere $H = I - \\frac{1}{n} \\mathbf{1}\\mathbf{1}^T$ is the centering matrix. For linear kernels $K = X X^T$ and $L = Y Y^T$, HSIC simplifies to the Frobenius norm of cross-covariance $\\|Y^T X\\|_F^2$.',
      mathFormulas: [
        {
          id: 'eq-hsic-trace',
          latex: '\\text{HSIC}(K, L) = \\frac{1}{(n-1)^2} \\text{Tr}(K H L H)',
          displayMode: true,
          label: '(Eq. 15)',
          description: 'Trace formulation of HSIC for centered Gram matrices.',
        },
      ],
    },
  ],
  footnotes: [
    {
      id: 4,
      text: 'Hilbert-Schmidt Independence Criterion uses centered Gram matrices $H = I - \\frac{1}{n}\\mathbf{1}\\mathbf{1}^T$ to ensure mean-subtracted feature space alignment.',
      referenceCount: 1,
    },
  ],
  citations: [CITATIONS_DATA.kornblith2019, CITATIONS_DATA.gurnee2026],
};

export const StructureSection: React.FC<{ onOpenWidget?: (widgetId: string) => void }> = ({
  onOpenWidget,
}) => {
  return <SectionContainer section={structureSectionData} onOpenWidget={onOpenWidget} />;
};
