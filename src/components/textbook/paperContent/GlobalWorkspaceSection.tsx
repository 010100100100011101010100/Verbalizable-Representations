import React from 'react';
import { SectionContainer } from '../SectionContainer';
import { TextSection } from '../../../types/textbook';
import { CITATIONS_DATA } from '../../../data/citationsData';

export const globalWorkspaceSectionData: TextSection = {
  id: 'global_workspace',
  number: '3',
  title: 'The Global Workspace (Layers 38–92)',
  subtitle: 'Empirical measurement of the low-rank workspace bottleneck, activation kurtosis sparsity, and capacity limits.',
  authors: ['Wes Gurnee', 'Nicholas Sofroniew', 'Jack Lindsey', 'Anthropic Interpretability Team'],
  contentBlocks: [
    {
      id: 'gw-p1',
      type: 'paragraph',
      text: 'Having established the [term:j_lens|Jacobian Logit Lens] readout methodology, we present empirical evidence that intermediate layers $\\ell \\in [38, 92]$ organize into an explicit [term:global_workspace|Global Workspace]. Unlike lower sensory layers where representations remain distributed across high-dimensional subvectors, workspace representations concentrate into low-rank verbalizable concept directions [cite:gurnee2026].',
    },
    {
      id: 'gw-h2-kurtosis',
      type: 'heading',
      headingLevel: 2,
      text: 'Distributional Sparsity & Excess Kurtosis (κ > 3)',
    },
    {
      id: 'gw-p2',
      type: 'paragraph',
      text: 'A key signature of concept ignition within the workspace is heavy-tailed distributional sparsity, measured by [term:excess_kurtosis|excess kurtosis] ($\\kappa$) of logit ranks [fn:3|Excess kurtosis measures distribution tail weight relative to a Gaussian baseline ($\\kappa_{\\text{normal}} = 0$).]:',
    },
    {
      id: 'gw-math-kurtosis',
      type: 'math',
      formula: {
        id: 'eq-excess-kurtosis',
        latex: '\\kappa = \\frac{\\mathbb{E}[(X - \\mu)^4]}{\\sigma^4} - 3',
        displayMode: true,
        label: '(Eq. 8)',
        description: 'Excess kurtosis formula evaluating heavy-tailed activation peaks during concept ignition.',
      },
    },
    {
      id: 'gw-p3',
      type: 'paragraph',
      text: 'In layers $38 \\le \\ell \\le 92$, values of $\\kappa$ rise sharply above 3.0 (peaking at $\\kappa \\approx 12.4$ around layer 65), demonstrating that specific verbalizable concepts ignite into dominant low-rank vectors while suppressing irrelevant background dimensions.',
    },
    {
      id: 'gw-h2-capacity',
      type: 'heading',
      headingLevel: 2,
      text: 'The ~25 Vector Workspace Capacity Ceiling',
    },
    {
      id: 'gw-p4',
      type: 'paragraph',
      text: 'A central theoretical contribution of our paper is quantifying the workspace [term:capacity_limit|capacity limit]. By progressively injecting synthetic concept vectors into the [term:residual_stream|residual stream], we measure the maximum number of simultaneous verbalizable concepts $N_{\\text{active}}$ that can occupy the workspace without mutual displacement:',
    },
    {
      id: 'gw-math-capacity',
      type: 'math',
      formula: {
        id: 'eq-capacity-limit',
        latex: 'N_{\\text{active}} = \\sum_{i=1}^{K} \\mathbb{I}(\\kappa(v_i) > \\tau_{\\text{kurtosis}}) \\le 25',
        displayMode: true,
        label: '(Eq. 9)',
        description: 'Mathematical formulation of the workspace concept capacity ceiling.',
      },
    },
    {
      id: 'gw-callout-displacement',
      type: 'callout',
      text: '**Categorical Displacement Phenomenon:** Attempting to inject a 26th concept vector causes the lowest-kurtosis concept in the workspace to be orthogonally displaced or suppressed. This confirms that the global workspace operates under an explicit low-rank information bottleneck.',
    },
    {
      id: 'gw-h2-concept-swap',
      type: 'heading',
      headingLevel: 2,
      text: 'Concept Swap Subvector Arithmetic',
    },
    {
      id: 'gw-p5',
      type: 'paragraph',
      text: 'Because workspace concepts are represented as linear vectors, we can perform precise subvector arithmetic [term:concept_swap|Concept Swap] inside hidden activations $h_\\ell$:',
    },
    {
      id: 'gw-math-concept-swap',
      type: 'math',
      formula: {
        id: 'eq-concept-swap',
        latex: 'h\'_\\ell = h_\\ell - v_{\\text{ConceptA}} + v_{\\text{ConceptB}}',
        displayMode: true,
        label: '(Eq. 10)',
        description: 'Linear subvector arithmetic swapping active concepts within workspace activations.',
      },
    },
    {
      id: 'gw-widget-5',
      type: 'interactive_widget_embed',
      widgetId: 'j_space_capacity',
      text: 'Test the **J-Space Capacity & Displacement Simulator** to test concept vector injection thresholds and observe categorical displacement.',
    },
  ],
  deepDives: [
    {
      id: 'deepdive-gw-capacity',
      title: 'Information Bottleneck & SVD Dimensionality Bounds',
      summary: 'Formal proof of workspace rank truncation via Singular Value Decomposition (SVD).',
      category: 'extended_data',
      fullContentMarkdown: 'We perform SVD on the activation matrix $H \\in \\mathbb{R}^{N \\times d}$ across layers $L38$ through $L92$. Plotting singular value spectra reveals a steep drop-off after singular value index $r = 25$.\n\n$$ \\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge \\sigma_{25} \\gg \\sigma_{26} \\approx 0 $$\n\nThis empirical rank truncation proves that although the residual stream space dimension is $d = 8192$, the active verbalizable global workspace operates in an effective subspace dimension of $r \\approx 25$.',
      mathFormulas: [
        {
          id: 'eq-svd-rank',
          latex: 'H = U \\Sigma V^T, \\quad \\text{rank}(H_{\\text{GW}}) \\approx 25',
          displayMode: true,
          label: '(Eq. 11)',
          description: 'Effective subspace rank truncation of workspace activations.',
        },
      ],
    },
  ],
  footnotes: [
    {
      id: 3,
      text: 'Excess kurtosis measures distribution tail weight relative to a Gaussian baseline ($\\kappa_{\\text{normal}} = 0$). High kurtosis indicates localized activation spikes.',
      referenceCount: 1,
    },
  ],
  citations: [CITATIONS_DATA.gurnee2026, CITATIONS_DATA.elizer2024],
};

export const GlobalWorkspaceSection: React.FC<{ onOpenWidget?: (widgetId: string) => void }> = ({
  onOpenWidget,
}) => {
  return <SectionContainer section={globalWorkspaceSectionData} onOpenWidget={onOpenWidget} />;
};
