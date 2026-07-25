import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { KatexMath } from '../src/components/textbook/KatexMath';
import { FormattedText } from '../src/components/textbook/FormattedText';
import { TooltipProvider } from '../src/context/TooltipContext';
import { ThemeProvider } from '../src/context/ThemeContext';

import { IntroSection } from '../src/components/textbook/paperContent/IntroSection';
import { MethodsSection } from '../src/components/textbook/paperContent/MethodsSection';
import { GlobalWorkspaceSection } from '../src/components/textbook/paperContent/GlobalWorkspaceSection';
import { StructureSection } from '../src/components/textbook/paperContent/StructureSection';
import { AlignmentSection } from '../src/components/textbook/paperContent/AlignmentSection';
import { DiscussionSection } from '../src/components/textbook/paperContent/DiscussionSection';

// Global mocks for DOM elements in Node environment if window/document undefined
if (typeof global.window === 'undefined') {
  const storageMap = new Map<string, string>();
  const classListSet = new Set<string>();

  (global as any).window = global;
  (global as any).localStorage = {
    getItem: (key: string) => storageMap.get(key) ?? null,
    setItem: (key: string, val: string) => storageMap.set(key, val),
    removeItem: (key: string) => storageMap.delete(key),
    clear: () => storageMap.clear(),
  };
  (global as any).document = {
    documentElement: {
      classList: {
        add: (cls: string) => classListSet.add(cls),
        remove: (cls: string) => classListSet.delete(cls),
        contains: (cls: string) => classListSet.has(cls),
      },
    },
    getElementById: () => null,
    addEventListener: () => {},
    removeEventListener: () => {},
  };
}

interface TestResult {
  category: string;
  name: string;
  passed: boolean;
  error?: string;
  outputPreview?: string;
}

const results: TestResult[] = [];

function runTest(category: string, name: string, fn: () => string | void) {
  try {
    const output = fn();
    results.push({ category, name, passed: true, outputPreview: output ? String(output).slice(0, 100) : undefined });
    console.log(`[PASS] [${category}] ${name}`);
  } catch (err: any) {
    results.push({ category, name, passed: false, error: err?.message || String(err) });
    console.error(`[FAIL] [${category}] ${name}\n  Error: ${err?.message || err}`);
  }
}

console.log('====================================================');
console.log('MILESTONE 3 EMPIRICAL CHALLENGER VERIFICATION SUITE');
console.log('====================================================\n');

// ----------------------------------------------------
// CATEGORY 1: FormattedText Regex Edge Cases
// ----------------------------------------------------
const formattedTextEdgeCases = [
  {
    label: 'Nested KaTeX brackets in display math: $$\\begin{matrix} [1, 2] \\end{matrix}$$',
    input: 'Matrix display math: $$\\begin{matrix} [1, 2] \\end{matrix}$$ is valid.',
    verify: (html: string) => {
      if (!html.includes('katex-display')) throw new Error('Expected katex-display class in output');
      if (!html.includes('[1, 2]')) throw new Error('Expected math content [1, 2] to be preserved in KaTeX markup');
    },
  },
  {
    label: 'Nested KaTeX brackets in inline math: $\\begin{bmatrix} a & b \\end{bmatrix}$',
    input: 'Matrix inline math: $\\begin{bmatrix} a & b \\end{bmatrix}$ in text.',
    verify: (html: string) => {
      if (!html.includes('katex')) throw new Error('Expected katex class in output');
    },
  },
  {
    label: 'Inline math containing square brackets: $[x]$',
    input: 'Array index $[x]$ here.',
    verify: (html: string) => {
      if (!html.includes('katex')) throw new Error('Expected katex class for inline math $[x]$');
    },
  },
  {
    label: 'Term tag with nested brackets in label: [term:global_workspace|Global [Workspace]]',
    input: 'Test tag [term:global_workspace|Global [Workspace]] here.',
    verify: (html: string) => {
      // Regex stops at first ], so [term:global_workspace|Global [Workspace] renders term, followed by remaining text
      if (!html.includes('inline-term-trigger')) throw new Error('Expected inline-term-trigger rendered');
    },
  },
  {
    label: 'Empty label in term tag: [term:j_lens|]',
    input: 'Check [term:j_lens|] here.',
    verify: (html: string) => {
      if (!html.includes('j_lens')) throw new Error('Expected fallback to termId "j_lens" when label is empty string');
      if (!html.includes('inline-term-trigger')) throw new Error('Expected inline-term-trigger');
    },
  },
  {
    label: 'Empty label in fn tag: [fn:1|]',
    input: 'Check [fn:1|] here.',
    verify: (html: string) => {
      if (!html.includes('[1]')) throw new Error('Expected footnote ref [1]');
    },
  },
  {
    label: 'Empty label in cite tag: [cite:gurnee2026|]',
    input: 'Check [cite:gurnee2026|] here.',
    verify: (html: string) => {
      if (!html.includes('Gurnee et al., 2026')) throw new Error('Expected default citation author string for empty label');
    },
  },
  {
    label: 'Missing pipe symbol in term tag: [term:j_lens]',
    input: 'Check [term:j_lens] here.',
    verify: (html: string) => {
      if (!html.includes('j_lens')) throw new Error('Expected termId j_lens to render when pipe is missing');
      if (!html.includes('inline-term-trigger')) throw new Error('Expected inline-term-trigger element');
    },
  },
  {
    label: 'Missing pipe symbol in fn tag: [fn:1]',
    input: 'Check [fn:1] here.',
    verify: (html: string) => {
      if (!html.includes('[1]')) throw new Error('Expected footnote ref [1]');
    },
  },
  {
    label: 'Missing pipe symbol in cite tag: [cite:gurnee2026]',
    input: 'Check [cite:gurnee2026] here.',
    verify: (html: string) => {
      if (!html.includes('Gurnee et al., 2026')) throw new Error('Expected citation author label');
    },
  },
  {
    label: 'Multi-line display math with raw newlines: $$\\n J_\\ell = \\frac{\\partial h}{\\partial h_\\ell} \\n$$',
    input: 'Display math with newlines:\n$$\n J_\\ell = \\frac{\\partial h}{\\partial h_\\ell} \n$$\nAfter math.',
    verify: (html: string) => {
      if (!html.includes('katex-display')) throw new Error('Expected katex-display class for multiline math block');
      if (!html.includes('After math.')) throw new Error('Expected trailing text "After math." to render');
    },
  },
  {
    label: 'Extra pipes in term tag label: [term:j_lens|Label|ExtraPipe]',
    input: 'Check [term:j_lens|Label|ExtraPipe] here.',
    verify: (html: string) => {
      if (!html.includes('Label|ExtraPipe')) throw new Error('Expected display label to include text after first pipe');
    },
  },
  {
    label: 'Adjacent multiple tags: [term:global_workspace][fn:1][cite:gurnee2026]',
    input: 'Adjacent [term:global_workspace][fn:1][cite:gurnee2026] test.',
    verify: (html: string) => {
      if (!html.includes('inline-term-trigger')) throw new Error('Expected term trigger');
      if (!html.includes('[1]')) throw new Error('Expected footnote ref');
      if (!html.includes('Gurnee et al., 2026')) throw new Error('Expected citation');
    },
  },
  {
    label: 'Non-existent citation key: [cite:unknown_key_2099]',
    input: 'Unknown citation [cite:unknown_key_2099] test.',
    verify: (html: string) => {
      if (!html.includes('[cite:unknown_key_2099]')) throw new Error('Expected fallback raw cite tag for missing key');
    },
  },
  {
    label: 'HTML XSS injection in raw text',
    input: 'Text with <script>alert("xss")</script> inside.',
    verify: (html: string) => {
      if (html.includes('<script>')) throw new Error('Raw script tag allowed in rendered html');
      if (!html.includes('&lt;script&gt;')) throw new Error('Expected HTML entities for script tags');
    },
  },
];

formattedTextEdgeCases.forEach(({ label, input, verify }) => {
  runTest('1. FormattedText Edge Cases', label, () => {
    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(FormattedText, { text: input })
      )
    );
    verify(html);
    return html;
  });
});

// ----------------------------------------------------
// CATEGORY 2: Textbook Section Component Mounting (6 Sections)
// ----------------------------------------------------
const sections = [
  { name: '1. IntroSection', component: IntroSection },
  { name: '2. MethodsSection', component: MethodsSection },
  { name: '3. GlobalWorkspaceSection', component: GlobalWorkspaceSection },
  { name: '4. StructureSection', component: StructureSection },
  { name: '5. AlignmentSection', component: AlignmentSection },
  { name: '6. DiscussionSection', component: DiscussionSection },
];

sections.forEach(({ name, component }) => {
  runTest('2. Section Mounting Safety', `Mount ${name} cleanly without errors`, () => {
    const element = React.createElement(
      ThemeProvider,
      null,
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(component, { onOpenWidget: (id: string) => console.log('Widget click:', id) })
      )
    );

    const html = ReactDOMServer.renderToStaticMarkup(element);

    if (typeof html !== 'string' || html.length < 100) {
      throw new Error(`Section ${name} rendered unexpectedly small or invalid HTML (length: ${html.length})`);
    }
    if (!html.includes('<article')) {
      throw new Error(`Section ${name} output does not contain expected <article> root element`);
    }
    if (!html.includes('SECTION')) {
      throw new Error(`Section ${name} output does not contain section header badge`);
    }

    return html;
  });
});

// ----------------------------------------------------
// SUMMARY REPORT PRINTING
// ----------------------------------------------------
console.log('\n====================================================');
console.log('RESULTS SUMMARY');
console.log('====================================================');
const total = results.length;
const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed).length;

console.log(`Total tests executed: ${total}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
  console.log('\nFAILED TESTS DETAILS:');
  results.filter((r) => !r.passed).forEach((r) => {
    console.log(`- [${r.category}] ${r.name}: ${r.error}`);
  });
} else {
  console.log('\nALL EMPIRICAL TESTS PASSED SUCCESSFULLY!');
}
console.log('====================================================\n');
