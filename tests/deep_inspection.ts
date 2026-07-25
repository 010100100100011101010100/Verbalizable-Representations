import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { KatexMath } from '../src/components/textbook/KatexMath';
import { FormattedText } from '../src/components/textbook/FormattedText';

console.log('=== DEEP INSPECTION TEST HARNESS ===');

// 1. Inspect multiline math rendering
const multilineText = 'Display math:\n$$\nJ_\\ell = \\frac{\\partial h}{\\partial h_\\ell}\n$$\nEnd.';
const multilineHtml = ReactDOMServer.renderToStaticMarkup(React.createElement(FormattedText, { text: multilineText }));
console.log('\n--- Multiline Math Output ---');
console.log(multilineHtml);
console.log('Contains katex-display?', multilineHtml.includes('katex-display'));

// 2. Inspect currency string rendering
const currencyText = 'Item A costs $10 and Item B costs $20.';
const currencyHtml = ReactDOMServer.renderToStaticMarkup(React.createElement(FormattedText, { text: currencyText }));
console.log('\n--- Currency String Output ---');
console.log(currencyHtml);

// 3. Inspect XSS in KatexMath error fallback
const xssMath = '\\invalidmacro{<script>alert("xss")</script>}';
const xssHtml = ReactDOMServer.renderToStaticMarkup(React.createElement(KatexMath, { math: xssMath, inline: true }));
console.log('\n--- KatexMath Error Fallback Output ---');
console.log(xssHtml);

// 4. Inspect term tag parsing
const termText = 'Check [term:j_lens|Jacobian Logit Lens] here.';
const termHtml = ReactDOMServer.renderToStaticMarkup(React.createElement(FormattedText, { text: termText }));
console.log('\n--- Term Tag Output ---');
console.log(termHtml);
