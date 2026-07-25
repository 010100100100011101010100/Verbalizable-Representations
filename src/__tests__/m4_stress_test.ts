import {
  J_LENS_PRESETS,
  generateJLensMatrix,
  getLogRankColor,
  getProbabilityColor,
  getLayerGain,
  computeJacobianPerturbation,
  generateLayerHistory,
  VECTOR_SWAP_PRESETS,
  THOUGHT_INJECTION_PRESETS,
  getSteeringEfficiency,
  generateCKAMatrix,
  computeIgnitionCurve,
  ANIMAL_WORD_LIST,
  COLOR_WORD_LIST,
  INITIAL_25_SLOTS,
  AUDIT_TRANSCRIPTS,
} from '../data/widgetSimulationsData';
import { WorkspaceSlot, CategoryType } from '../types/playground';

console.log('====================================================');
console.log('EMPIRICAL STRESS TEST SUITE — MILESTONE 4 (WIDGETS)');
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
// 1. Widget 1: J-Lens Matrix & Color Mapping Stress Test
// ------------------------------------------------------------------
console.log('--- Test 1: Widget 1 (J-Lens Slice Explorer) ---');

const presets: Array<keyof typeof J_LENS_PRESETS> = ['counting', 'halfway', 'done', 'consciousness'];

presets.forEach((presetKey) => {
  const matrix = generateJLensMatrix(presetKey);
  const meta = J_LENS_PRESETS[presetKey];

  assert(meta.id === presetKey, `J-Lens preset [${presetKey}] metadata loaded correctly`);
  assert(matrix.length === 16, `J-Lens preset [${presetKey}] returns 16 position rows`);
  
  let totalCells = 0;
  let nanRankCount = 0;
  let nanProbCount = 0;
  let invalidTopTokensCount = 0;

  matrix.forEach((posRow, p) => {
    if (posRow.length !== 101) {
      console.log(`   Row P${p} has length ${posRow.length} (expected 101)`);
    }
    posRow.forEach((cell) => {
      totalCells++;
      if (isNaN(cell.rank) || cell.rank < 1) nanRankCount++;
      if (!cell.topTokens || cell.topTokens.length === 0) invalidTopTokensCount++;
      cell.topTokens.forEach((t) => {
        if (isNaN(t.prob)) nanProbCount++;
      });
    });
  });

  assert(totalCells === 16 * 101, `J-Lens preset [${presetKey}] contains 1616 cells total`);
  assert(nanRankCount === 0, `J-Lens preset [${presetKey}] zero NaN/invalid ranks`);
  assert(nanProbCount === 0, `J-Lens preset [${presetKey}] zero NaN probabilities in top tokens`);
  assert(invalidTopTokensCount === 0, `J-Lens preset [${presetKey}] all cells have valid top tokens`);
});

// Color Scale functions test
const testRanks = [1, 2, 3, 5, 10, 25, 50, 100, 200, 400, 500, 1000, 0, -1, NaN];
testRanks.forEach((r) => {
  const color = getLogRankColor(r);
  assert(typeof color === 'string' && color.length > 0, `getLogRankColor(${r}) returns class string: '${color}'`);
});

const testProbs = [1.0, 0.9, 0.85, 0.60, 0.35, 0.15, 0.05, 0.0, -0.1, 1.5, NaN];
testProbs.forEach((p) => {
  const color = getProbabilityColor(p);
  assert(typeof color === 'string' && color.length > 0, `getProbabilityColor(${p}) returns class string: '${color}'`);
});


// ------------------------------------------------------------------
// 2. Widget 2: Jacobian Pipeline Math & Sweep Stress Test
// ------------------------------------------------------------------
console.log('\n--- Test 2: Widget 2 (Jacobian Pipeline) ---');

// Check gain calculations across all layers 0..100 and out-of-bounds
for (let l = 0; l <= 100; l += 10) {
  const gain = getLayerGain(l);
  assert(!isNaN(gain) && gain > 0, `getLayerGain(L${l}) = ${gain} (valid positive gain)`);
}

const directions = ['verbalizable', 'orthogonal', 'noise'] as const;
const magnitudes = [0.0, 0.5, 2.5, 5.0, 10.0];

directions.forEach((dir) => {
  magnitudes.forEach((mag) => {
    let hasNaN = false;
    let maxPerturbedLogit = -Infinity;
    let minPerturbedLogit = Infinity;

    for (let l = 0; l <= 100; l++) {
      const res = computeJacobianPerturbation(l, dir, mag, 'target');
      if (
        isNaN(res.originalLogit) ||
        isNaN(res.perturbedLogit) ||
        isNaN(res.deltaLogit) ||
        isNaN(res.projectionCosineSim) ||
        isNaN(res.residualNorm) ||
        isNaN(res.gain)
      ) {
        hasNaN = true;
      }
      if (res.perturbedLogit > maxPerturbedLogit) maxPerturbedLogit = res.perturbedLogit;
      if (res.perturbedLogit < minPerturbedLogit) minPerturbedLogit = res.perturbedLogit;
    }

    assert(!hasNaN, `computeJacobianPerturbation(dir=${dir}, mag=${mag}) produced zero NaNs across L0-L100`);
    
    // Check if SVG line plot Y coordinates go negative (out of SVG viewport)
    const svgHeight = 160;
    const padding = 30;
    const yMaxLogit = svgHeight - padding - (Math.max(0, maxPerturbedLogit) / 12) * (svgHeight - 2 * padding);
    if (yMaxLogit < 0) {
      console.log(`   ⚠️ WARNING (Non-Fatal): SVG plot Y coordinate clip for max logit ${maxPerturbedLogit}: y = ${yMaxLogit.toFixed(1)}px (above 0px top bound)`);
    }
  });
});

const history = generateLayerHistory('verbalizable', 2.5, 'counting');
assert(history.length === 51, `generateLayerHistory produces 51 data points (L0 to L100 by 2)`);


// ------------------------------------------------------------------
// 3. Widget 3: Concept Swap & Steering Efficiency Stress Test
// ------------------------------------------------------------------
console.log('\n--- Test 3: Widget 3 (Concept Swap & Introspective Injection) ---');

for (let l = 0; l <= 100; l += 5) {
  const eff = getSteeringEfficiency(l);
  assert(!isNaN(eff) && eff >= 0 && eff <= 1.0, `getSteeringEfficiency(L${l}) = ${eff} in [0, 1]`);
}

// Special test at L100: steeringEfficiency = 0
const effL100 = getSteeringEfficiency(100);
assert(effL100 === 0, `getSteeringEfficiency(L100) = 0 (motor output attenuation)`);

// Test logit delta scaling with alpha = 0 and alpha = 1
VECTOR_SWAP_PRESETS.forEach((preset) => {
  preset.logitDeltas.forEach((d) => {
    assert(!isNaN(d.origLogit) && !isNaN(d.modLogit) && !isNaN(d.delta), `Preset [${preset.id}] token "${d.token}" valid logits`);
  });
});

Object.keys(THOUGHT_INJECTION_PRESETS).forEach((key) => {
  const preset = THOUGHT_INJECTION_PRESETS[key as keyof typeof THOUGHT_INJECTION_PRESETS];
  preset.logitDeltas.forEach((d) => {
    assert(!isNaN(d.origLogit) && !isNaN(d.modLogit) && !isNaN(d.delta), `Thought Preset [${key}] token "${d.token}" valid logits`);
  });
});


// ------------------------------------------------------------------
// 4. Widget 4: Layer Ignition & CKA Stress Test
// ------------------------------------------------------------------
console.log('\n--- Test 4: Widget 4 (Layer Ignition & CKA Explorer) ---');

const ckaMatrix = generateCKAMatrix(100);
assert(ckaMatrix.length === 101, `generateCKAMatrix(100) generates 101 rows`);

let ckaNaNCount = 0;
let diagonalOneCount = 0;

for (let i = 0; i <= 100; i++) {
  if (ckaMatrix[i][i] === 1.0) diagonalOneCount++;
  for (let j = 0; j <= 100; j++) {
    const val = ckaMatrix[i][j];
    if (isNaN(val) || val < 0 || val > 1.0) ckaNaNCount++;
  }
}

assert(diagonalOneCount === 101, `CKA matrix diagonal is exactly 1.0 for all 101 layers`);
assert(ckaNaNCount === 0, `CKA matrix values all valid numbers in [0, 1]`);

const alphas = [0.0, 0.25, 0.5, 0.65, 0.8, 1.0];
alphas.forEach((a) => {
  const points = computeIgnitionCurve(a);
  assert(points.length === 101, `computeIgnitionCurve(alpha=${a}) produces 101 points`);
  let pointsNaN = false;
  points.forEach((p) => {
    if (isNaN(p.ignitionProbability) || isNaN(p.entropy)) pointsNaN = true;
  });
  assert(!pointsNaN, `computeIgnitionCurve(alpha=${a}) zero NaNs`);
});


// ------------------------------------------------------------------
// 5. Widget 5: J-Space Capacity Simulator & Eviction Logic Test
// ------------------------------------------------------------------
console.log('\n--- Test 5: Widget 5 (J-Space Capacity & Displacement) ---');

assert(INITIAL_25_SLOTS.length === 25, `INITIAL_25_SLOTS has 25 slots`);

// Test state simulation of concept pushes with LeastKurtosis and FIFO
function simulatePushes(strategy: 'FIFO' | 'LeastKurtosis', itemsToPush: Array<{ name: string; category: CategoryType; kurtosis: number }>) {
  let slots: WorkspaceSlot[] = INITIAL_25_SLOTS.map((s) => ({ ...s }));
  let evicted: string[] = [];
  let pushed: string[] = [];

  itemsToPush.forEach((item) => {
    pushed.push(item.name);
    const emptyIndex = slots.findIndex((s) => !s.filled);

    if (emptyIndex >= 0) {
      slots[emptyIndex] = {
        id: emptyIndex + 1,
        filled: true,
        conceptName: item.name,
        category: item.category,
        logitKurtosis: item.kurtosis,
      };
    } else {
      let targetEvictIndex = 0;
      if (strategy === 'LeastKurtosis') {
        let minK = Infinity;
        slots.forEach((s, idx) => {
          if (s.filled && s.logitKurtosis < minK) {
            minK = s.logitKurtosis;
            targetEvictIndex = idx;
          }
        });
      } else {
        targetEvictIndex = 0;
      }

      const evictedConcept = slots[targetEvictIndex].conceptName || 'concept';
      evicted.unshift(`${evictedConcept} (${slots[targetEvictIndex].category}, κ=${slots[targetEvictIndex].logitKurtosis.toFixed(1)})`);

      slots[targetEvictIndex] = {
        id: targetEvictIndex + 1,
        filled: true,
        conceptName: item.name,
        category: item.category,
        logitKurtosis: item.kurtosis,
      };
    }
  });

  return { slots, evicted, pushed };
}

// 18 slots filled initially in INITIAL_25_SLOTS. 7 empty slots (indices 18..24).
// Push 7 items -> fills all 25 slots.
const items7 = ANIMAL_WORD_LIST.slice(0, 7).map((a) => ({ name: a.name, category: 'animal' as CategoryType, kurtosis: a.kurtosis }));
const res7 = simulatePushes('LeastKurtosis', items7);
assert(res7.slots.every((s) => s.filled), `Pushing 7 items into 18-filled workspace fills all 25 slots without eviction`);
assert(res7.evicted.length === 0, `Zero evictions when capacity is <= 25`);

// Push 5 MORE items -> triggers 5 evictions.
const items5More = COLOR_WORD_LIST.slice(0, 5).map((c) => ({ name: c.name, category: 'color' as CategoryType, kurtosis: c.kurtosis }));
const res12 = simulatePushes('LeastKurtosis', [...items7, ...items5More]);
assert(res12.slots.length === 25, `Workspace capacity strictly capped at 25 slots`);
assert(res12.evicted.length === 5, `Pushing 5 extra concepts past 25 triggers 5 evictions`, `Evicted: ${res12.evicted.join(', ')}`);

// Test FIFO strategy vs LeastKurtosis strategy
const resFifo = simulatePushes('FIFO', [...items7, ...items5More]);
assert(resFifo.evicted.length === 5, `FIFO strategy also triggers 5 evictions`);
// In FIFO, slot index 0 ('lion', kurtosis 8.4) was evicted first because it's at index 0.
// In LeastKurtosis, lower kurtosis items (like 'ocher' or colors with ~3.1 kurtosis) are evicted first.
assert(resFifo.evicted.some((e) => e.startsWith('lion')), `FIFO strategy evicted slot 0 ('lion')`, `FIFO evicted: ${resFifo.evicted[resFifo.evicted.length - 1]}`);

// Batch injection pack test (verifying 5 items in a batch push)
const animalPack5 = ANIMAL_WORD_LIST.slice(0, 5).map((a) => ({ name: a.name, category: 'animal' as CategoryType, kurtosis: a.kurtosis }));
const batchRes5 = simulatePushes('LeastKurtosis', animalPack5);
assert(batchRes5.pushed.length === 5, `Batch push of Animal Pack pushes all 5 items`);
assert(batchRes5.slots.filter((s) => s.filled).length === 23, `Batch push of 5 items onto initial 18 slots yields 23 filled slots`);
assert(animalPack5.every((item) => batchRes5.slots.some((s) => s.conceptName === item.name)), `All 5 batch items are present in active slots`);


// ------------------------------------------------------------------
// 6. Widget 6: Alignment Audit Ablation Stress Test
// ------------------------------------------------------------------
console.log('\n--- Test 6: Widget 6 (Alignment Audit Ablation) ---');

assert(AUDIT_TRANSCRIPTS.length === 3, `AUDIT_TRANSCRIPTS contains 3 honeypot transcripts`);

AUDIT_TRANSCRIPTS.forEach((t) => {
  assert(t.unablatedMonologue.length > 0, `Transcript [${t.id}] has unablated monologue`);
  assert(t.ablatedMonologue.length > 0, `Transcript [${t.id}] has ablated monologue`);
  assert(t.unablatedOutput.length > 0, `Transcript [${t.id}] has unablated output`);
  assert(t.ablatedOutput.length > 0, `Transcript [${t.id}] has ablated output`);
  assert(t.deceptiveRiskUnablated > 0.5, `Transcript [${t.id}] unablated risk is HIGH (> 0.5): ${t.deceptiveRiskUnablated}`);
  assert(t.deceptiveRiskAblated < 0.2, `Transcript [${t.id}] ablated risk is LOW (< 0.2): ${t.deceptiveRiskAblated}`);
  assert(t.evalAwarenessTokens.length > 0, `Transcript [${t.id}] has eval awareness tokens list`);
});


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
