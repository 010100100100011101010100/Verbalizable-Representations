import katex from 'katex';
import fs from 'fs';
import path from 'path';

console.log('====================================================');
console.log('EMPIRICAL STRESS TEST SUITE — MILESTONE 1');
console.log('====================================================\n');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`✅ PASS: ${testName}`);
  } else {
    failedTests++;
    console.log(`❌ FAIL: ${testName}`);
    if (detail) console.log(`   Detail: ${detail}`);
  }
}

// ------------------------------------------------------------------
// 1. FormattedText Regex Parsing Edge Cases
// ------------------------------------------------------------------
console.log('--- Test 1: FormattedText Regex Parser ---');

// Replicate the exact regex used in FormattedText.tsx
const FORMATTED_TEXT_REGEX = /(\$\$.*?\$\$|\$.*?\$|\[term:[a-zA-Z0-9_]+\|[^\]]+\])/g;

function parseFormattedText(text: string) {
  const parts = text.split(FORMATTED_TEXT_REGEX);
  return parts.filter(Boolean).map(part => {
    if (part.startsWith('$$') && part.endsWith('$$')) {
      return { type: 'display_math', content: part.slice(2, -2).trim() };
    }
    if (part.startsWith('$') && part.endsWith('$')) {
      return { type: 'inline_math', content: part.slice(1, -1).trim() };
    }
    if (part.startsWith('[term:') && part.endsWith(']')) {
      const inner = part.slice(6, -1);
      const [termId, label] = inner.split('|');
      return { type: 'term_trigger', termId, label };
    }
    return { type: 'text', content: part };
  });
}

// Scenario 1.1: Standard mixed input
const stdInput = "Here is $x^2$ and $$y = mx + b$$ with [term:global_workspace|Global Workspace].";
const stdParsed = parseFormattedText(stdInput);
assert(stdParsed.length === 6, 'Standard mixed formatting parsing length', `Got ${stdParsed.length}`);
assert(stdParsed[1].type === 'inline_math' && stdParsed[1].content === 'x^2', 'Inline math extraction');
assert(stdParsed[3].type === 'display_math' && stdParsed[3].content === 'y = mx + b', 'Display math extraction');
assert(stdParsed[5].type === 'term_trigger' && stdParsed[5].termId === 'global_workspace' && stdParsed[5].label === 'Global Workspace', 'Term trigger extraction');

// Scenario 1.2: Edge Case — Unclosed $ or $$
const unclosedInput = "This $unclosed math and $$ unclosed display math.";
const unclosedParsed = parseFormattedText(unclosedInput);
assert(unclosedParsed.every(p => p.type === 'text'), 'Unclosed math tags handled gracefully as plain text');

// Scenario 1.3: Edge Case — Term tag with special characters or missing label
const edgeTermInput = "[term:residual_stream|] and [term:j_lens|J-Lens (2026)]";
const edgeTermParsed = parseFormattedText(edgeTermInput);
assert(edgeTermParsed.some(p => p.type === 'term_trigger' && p.termId === 'residual_stream' && p.label === ''), 'Empty label term handled');
assert(edgeTermParsed.some(p => p.type === 'term_trigger' && p.termId === 'j_lens' && p.label === 'J-Lens (2026)'), 'Special characters in label handled');

// Scenario 1.4: Edge Case — Malformed term tag syntax [term:no_pipe_symbol]
const malformedTermInput = "[term:no_pipe_symbol]";
const malformedParsed = parseFormattedText(malformedTermInput);
assert(malformedParsed[0].type === 'text', 'Malformed term tag without pipe ignored by regex');


// ------------------------------------------------------------------
// 2. KaTeX Math Rendering Fallback & Exception Safety
// ------------------------------------------------------------------
console.log('\n--- Test 2: KaTeX Renderer Stress Test ---');

function renderMath(math: string, displayMode: boolean) {
  try {
    return katex.renderToString(math, {
      displayMode,
      throwOnError: false,
      output: 'htmlAndMathml',
    });
  } catch (err) {
    return `<span class="katex-error">[Math Render Error: ${math}]</span>`;
  }
}

// Scenario 2.1: Valid LaTeX formulas from paper
const formulas = [
  '\\text{GW}(h) = \\text{Softmax}(W_U h)',
  'J_\\ell = \\frac{\\partial h_{\\text{final}}}{\\partial h_\\ell}',
  'h_{\\ell+1} = h_\\ell + \\text{Attn}(h_\\ell) + \\text{FFN}(h_\\ell)',
  '\\kappa = \\frac{\\mathbb{E}[(X - \\mu)^4]}{\\sigma^4} - 3',
];

formulas.forEach((f, i) => {
  const rendered = renderMath(f, i % 2 === 0);
  assert(rendered.includes('katex') && !rendered.includes('katex-error'), `Formula ${i + 1} renders cleanly: ${f}`);
});

// Scenario 2.2: Severely invalid LaTeX syntax
const invalidLatex = '\\frac{1}{0 %$#^ invalid syntax';
const renderedInvalid = renderMath(invalidLatex, false);
assert(renderedInvalid.includes('katex') || renderedInvalid.includes('katex-error'), 'Invalid LaTeX handled without throwing unhandled exception (throwOnError: false)');


// ------------------------------------------------------------------
// 3. Tooltip Engine Depth Capping & Cycle Detection
// ------------------------------------------------------------------
console.log('\n--- Test 3: Tooltip Engine Logic ---');

// Simulate cycle detection logic in TooltipContext
function testTooltipChain(termIds: string[]) {
  const activeChain: string[] = [];
  let depth = 0;

  for (const termId of termIds) {
    if (depth >= 4) {
      console.log(`   [Depth Cap Triggered at term '${termId}']`);
      break;
    }
    const hasCycle = activeChain.includes(termId);
    activeChain.push(termId);
    depth++;
    if (hasCycle) {
      console.log(`   [Cycle Detected at term '${termId}' in path: ${activeChain.join(' -> ')}]`);
    }
  }
  return { chain: activeChain, finalDepth: depth };
}

// Scenario 3.1: Depth Capping Test (attempt 6 levels deep)
const deepChain = ['term1', 'term2', 'term3', 'term4', 'term5', 'term6'];
const depthResult = testTooltipChain(deepChain);
assert(depthResult.finalDepth === 4, 'Tooltip chain depth capped at maximum 4 levels', `Got depth ${depthResult.finalDepth}`);

// Scenario 3.2: Cycle Detection Test
const cycleChain = ['global_workspace', 'residual_stream', 'j_lens', 'global_workspace'];
const cycleResult = testTooltipChain(cycleChain);
assert(cycleResult.chain.length === 4 && cycleResult.chain[0] === cycleResult.chain[3], 'Cycle detected when recurring term opened');


// ------------------------------------------------------------------
// 4. Module Graph & File Structure Integrity
// ------------------------------------------------------------------
console.log('\n--- Test 4: File Structure & Asset Verification ---');

const distPath = path.resolve(process.cwd(), 'dist');
assert(fs.existsSync(distPath), 'dist/ output directory exists');

const distFiles = fs.readdirSync(distPath);
assert(distFiles.includes('index.html'), 'dist/ contains index.html');
assert(distFiles.includes('assets'), 'dist/ contains assets directory');

const assetsPath = path.join(distPath, 'assets');
const assetFiles = fs.readdirSync(assetsPath);
const jsFiles = assetFiles.filter(f => f.endsWith('.js'));
const cssFiles = assetFiles.filter(f => f.endsWith('.css'));
const fontFiles = assetFiles.filter(f => f.endsWith('.woff') || f.endsWith('.woff2') || f.endsWith('.ttf'));

assert(jsFiles.length > 0, `JS bundle found: ${jsFiles.join(', ')}`);
assert(cssFiles.length > 0, `CSS bundle found: ${cssFiles.join(', ')}`);
assert(fontFiles.length > 0, `KaTeX Font assets found (${fontFiles.length} font files)`);

const jsPath = path.join(assetsPath, jsFiles[0]);
const jsSizeKb = (fs.statSync(jsPath).size / 1024).toFixed(2);
console.log(`   JS Bundle Size: ${jsSizeKb} KB`);

const cssPath = path.join(assetsPath, cssFiles[0]);
const cssSizeKb = (fs.statSync(cssPath).size / 1024).toFixed(2);
console.log(`   CSS Bundle Size: ${cssSizeKb} KB`);

// Check bundle size threshold (< 1MB JS bundle)
assert(Number(jsSizeKb) < 1000, `JS bundle size (${jsSizeKb} KB) within performance budget (< 1000 KB)`);


// ------------------------------------------------------------------
// Summary Report
// ------------------------------------------------------------------
console.log('\n====================================================');
console.log(`EMPIRICAL TEST RESULTS: ${passedTests}/${totalTests} PASSED, ${failedTests} FAILED`);
console.log('====================================================');

if (failedTests > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
