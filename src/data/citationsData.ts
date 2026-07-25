import { Citation } from '../types/textbook';

export const CITATIONS_DATA: Record<string, Citation> = {
  gurnee2026: {
    id: 'gurnee2026',
    authors: 'Wes Gurnee, Nicholas Sofroniew, Jack Lindsey, et al.',
    year: 2026,
    title: 'Verbalizable Representations Form a Global Workspace in Language Models',
    venue: 'Anthropic Research Technical Report',
    url: 'https://arxiv.org/abs/2607.00000',
  },
  baars1988: {
    id: 'baars1988',
    authors: 'Bernard J. Baars',
    year: 1988,
    title: 'A Cognitive Theory of Consciousness',
    venue: 'Cambridge University Press',
    url: 'https://doi.org/10.1017/CBO9780511526817',
  },
  nostalgebraist2020: {
    id: 'nostalgebraist2020',
    authors: 'nostalgebraist',
    year: 2020,
    title: 'interpreting gpt: the logit lens',
    venue: 'LessWrong Interpretability Series',
    url: 'https://www.lesswrong.com/posts/AcKRB8wDpdaN6vDj7/interpreting-gpt-the-logit-lens',
  },
  kornblith2019: {
    id: 'kornblith2019',
    authors: 'Simon Kornblith, Mohammad Norouzi, Honglak Lee, Geoffrey Hinton',
    year: 2019,
    title: 'Similarity of Neural Network Representations Revisited',
    venue: 'International Conference on Machine Learning (ICML)',
    url: 'https://arxiv.org/abs/1905.00414',
  },
  elizer2024: {
    id: 'elizer2024',
    authors: 'Anthropic Interpretability Team',
    year: 2024,
    title: 'Mapping the Mind of a Large Language Model',
    venue: 'Anthropic Research',
    url: 'https://www.anthropic.com/research/mapping-mind-language-model',
  },
};
