import React from 'react';
import ReactDOMServer from 'react-dom/server';
import katex from 'katex';
import { KatexMath } from '../src/components/textbook/KatexMath';

console.log('=== KATEX EXCEPTION FALLBACK HTML ESCAPING TEST ===');

// Mock katex.renderToString to throw an exception when called
const originalRenderToString = katex.renderToString;
(katex as any).renderToString = () => {
  throw new Error('Simulated KaTeX internal exception');
};

const xssMath = '<img src=x onerror=alert(1)>';
const html = ReactDOMServer.renderToStaticMarkup(React.createElement(KatexMath, { math: xssMath, inline: true }));
console.log('Rendered Fallback HTML:');
console.log(html);

if (html.includes('<img src=x onerror=alert(1)>')) {
  console.log('VULNERABILITY CONFIRMED: Raw HTML is unescaped in error fallback string!');
} else {
  console.log('HTML is properly escaped.');
}

// Restore
(katex as any).renderToString = originalRenderToString;
