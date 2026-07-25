import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { KatexMath } from '../src/components/textbook/KatexMath';
import { FormattedText } from '../src/components/textbook/FormattedText';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';

// Basic mock for browser globals required by ThemeContext in Node environment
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
  };
}

interface TestResult {
  name: string;
  category: string;
  passed: boolean;
  error?: string;
  details?: string;
}

const results: TestResult[] = [];

function runTest(category: string, name: string, fn: () => void) {
  try {
    fn();
    results.push({ category, name, passed: true });
    console.log(`[PASS] [${category}] ${name}`);
  } catch (err: any) {
    results.push({ category, name, passed: false, error: err?.message || String(err) });
    console.error(`[FAIL] [${category}] ${name}\n  Error: ${err?.message || err}`);
  }
}

console.log('====================================================');
console.log('STARTING EMPIRICAL STRESS TEST SUITE FOR MILESTONE 1');
console.log('====================================================\n');

// ----------------------------------------------------
// CATEGORY 1: Target TeX Expressions from Research Paper
// ----------------------------------------------------
const targetEquations = [
  { label: "J_ell", math: "J_\\ell" },
  { label: "lens(h_ell)", math: "\\text{lens}(h_\\ell)" },
  { label: "W_U", math: "W_U" },
  { label: "alpha", math: "\\alpha" },
  { label: "Jacobian fraction", math: "\\frac{\\partial h_{\\text{final},t'}}{\\partial h_{\\ell,t}}" },
  { label: "excess kurtosis formula", math: "\\kappa = \\frac{\\mu_4}{\\sigma^4} - 3 > 3" },
  { label: "CKA formula", math: "\\text{CKA}(K, L) = \\frac{\\text{HSIC}(K, L)}{\\sqrt{\\text{HSIC}(K, K) \\text{HSIC}(L, L)}}" },
];

targetEquations.forEach(({ label, math }) => {
  runTest("1. Target Paper TeX Inputs", `KatexMath inline: ${label}`, () => {
    const html = ReactDOMServer.renderToStaticMarkup(React.createElement(KatexMath, { math, inline: true }));
    if (!html.includes("katex")) {
      throw new Error(`Expected rendered html to contain katex output, got: ${html}`);
    }
  });

  runTest("1. Target Paper TeX Inputs", `KatexMath block: ${label}`, () => {
    const html = ReactDOMServer.renderToStaticMarkup(React.createElement(KatexMath, { math, block: true }));
    if (!html.includes("katex")) {
      throw new Error(`Expected rendered html to contain katex output, got: ${html}`);
    }
  });
});

// ----------------------------------------------------
// CATEGORY 2: Malformed / Invalid TeX Syntax (Crash & Exception Safety)
// ----------------------------------------------------
const malformedTeXs = [
  { label: "Unmatched opening brace", math: "\\frac{1}{2" },
  { label: "Unknown TeX command", math: "\\nonexistentcmd{xyz}" },
  { label: "Double subscript error", math: "x_a_b" },
  { label: "Double superscript error", math: "x^a^b" },
  { label: "Dangling subscript", math: "x_" },
  { label: "Invalid environment", math: "\\begin{matrix} 1 & 2" },
  { label: "Empty math string", math: "" },
  { label: "Whitespace only", math: "   " },
  { label: "Extreme nesting", math: "\\frac{1}{\\frac{2}{\\frac{3}{\\frac{4}{\\frac{5}{6}}}}}" },
];

malformedTeXs.forEach(({ label, math }) => {
  runTest("2. Malformed TeX Robustness", `KatexMath handles: ${label}`, () => {
    const html = ReactDOMServer.renderToStaticMarkup(React.createElement(KatexMath, { math, inline: true }));
    if (typeof html !== "string" || html.length === 0) {
      throw new Error("Component returned empty string or non-string");
    }
  });
});

// ----------------------------------------------------
// CATEGORY 3: Security & Escaping in KatexMath Error Handler
// ----------------------------------------------------
runTest("3. Security & Escaping", "KatexMath error fallback XSS escaping", () => {
  const xssMath = "\\invalidmacro{<script>alert(\"xss\")</script>}";
  const html = ReactDOMServer.renderToStaticMarkup(React.createElement(KatexMath, { math: xssMath, inline: true }));
  if (html.includes("<script>")) {
    throw new Error(`SECURITY VULNERABILITY: Raw unescaped HTML tag found in output: ${html}`);
  }
});

// ----------------------------------------------------
// CATEGORY 4: FormattedText Parsing & Math Delimiter Stress
// ----------------------------------------------------
const formattedTextCases = [
  {
    label: "Standard text with inline math and term",
    input: "The stream $h_\\ell \\in \\mathbb{R}^d$ uses [term:j_lens|J-Lens].",
  },
  {
    label: "Display math block",
    input: "Formula: $$J_\\ell = \\frac{\\partial h_{\\text{final}}}{\\partial h_\\ell}$$ is crucial.",
  },
  {
    label: "Currency text with single dollars ($10 and $20)",
    input: "Item A costs $10 and Item B costs $20.",
  },
  {
    label: "Unmatched display math $$x^2$",
    input: "Unmatched start $$x^2$ end",
  },
  {
    label: "Unmatched display math $x^2$$",
    input: "Unmatched start $x^2$$ end",
  },
  {
    label: "Single dollar at end of string",
    input: "Dangling dollar $",
  },
  {
    label: "Triple dollars $$$x$$$",
    input: "Triple dollar $$$x$$$",
  },
  {
    label: "Escaped dollar \\$100",
    input: "Escaped dollar \\$100 test $x=1$",
  },
  {
    label: "Multiline display math with newlines",
    input: "Display math:\n$$\nJ_\\ell = \\frac{\\partial h}{\\partial h_\\ell}\n$$\nEnd.",
  },
  {
    label: "Term tag missing pipe [term:bad_term]",
    input: "Check [term:bad_term] here.",
  },
  {
    label: "Term tag with empty label [term:j_lens|]",
    input: "Check [term:j_lens|] here.",
  },
  {
    label: "Term tag with extra pipe [term:j_lens|Label|Extra]",
    input: "Check [term:j_lens|Label|Extra] here.",
  },
  {
    label: "HTML script tag inside FormattedText",
    input: "Text with <script>alert(\"xss\")</script> inside.",
  },
];

formattedTextCases.forEach(({ label, input }) => {
  runTest("4. FormattedText Parsing", `FormattedText handles: ${label}`, () => {
    const html = ReactDOMServer.renderToStaticMarkup(React.createElement(FormattedText, { text: input }));
    if (typeof html !== "string" || html.length === 0) {
      throw new Error("FormattedText returned empty output");
    }
  });
});

// ----------------------------------------------------
// CATEGORY 5: ThemeContext Robustness & State Verification
// ----------------------------------------------------
const ThemeTester: React.FC = () => {
  const { theme, toggleTheme, setTheme } = useTheme();
  return React.createElement("div", null,
    React.createElement("span", { id: "theme-status" }, theme),
    React.createElement("button", { id: "toggle-btn", onClick: toggleTheme }, "Toggle"),
    React.createElement("button", { id: "set-light", onClick: () => setTheme("light") }, "Light"),
    React.createElement("button", { id: "set-dark", onClick: () => setTheme("dark") }, "Dark")
  );
};

runTest("5. ThemeContext", "Default theme is dark when localStorage empty", () => {
  window.localStorage.clear();
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(ThemeProvider, null, React.createElement(ThemeTester, null))
  );
  if (!html.includes("dark")) {
    throw new Error(`Expected default theme to be dark, got: ${html}`);
  }
});

runTest("5. ThemeContext", "Loads theme from localStorage when set to light", () => {
  window.localStorage.clear();
  window.localStorage.setItem("gw_paper_theme", "light");
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(ThemeProvider, null, React.createElement(ThemeTester, null))
  );
  if (!html.includes("light")) {
    throw new Error(`Expected theme loaded from localStorage to be light, got: ${html}`);
  }
});

runTest("5. ThemeContext", "Handles corrupted/invalid localStorage value gracefully", () => {
  window.localStorage.clear();
  window.localStorage.setItem("gw_paper_theme", "invalid_theme_value_123");
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(ThemeProvider, null, React.createElement(ThemeTester, null))
  );
  if (!html.includes("dark")) {
    throw new Error(`Expected invalid localStorage value to fallback to dark, got: ${html}`);
  }
});

runTest("5. ThemeContext", "useTheme throws error outside ThemeProvider", () => {
  let thrown = false;
  try {
    ReactDOMServer.renderToStaticMarkup(React.createElement(ThemeTester, null));
  } catch (err: any) {
    if (err.message.includes("useTheme must be used within a ThemeProvider")) {
      thrown = true;
    }
  }
  if (!thrown) {
    throw new Error("Expected useTheme to throw error when rendered outside ThemeProvider");
  }
});

// ----------------------------------------------------
// SUMMARY REPORT PRINT
// ----------------------------------------------------
console.log("\n====================================================");
console.log("EMPIRICAL STRESS TEST RESULTS SUMMARY");
console.log("====================================================");
const total = results.length;
const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed).length;

console.log(`Total tests run: ${total}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
  console.log("\nFAILED TESTS DETAILED:");
  results.filter((r) => !r.passed).forEach((r) => {
    console.log(`- [${r.category}] ${r.name}: ${r.error}`);
  });
}
console.log("====================================================\n");
