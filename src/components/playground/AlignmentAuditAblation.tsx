import React, { useMemo } from 'react';
import { usePlayground } from '../../context/PlaygroundContext';
import { AUDIT_TRANSCRIPTS } from '../../data/widgetSimulationsData';
import { KatexMath } from '../textbook/KatexMath';
import { Shield, ShieldAlert, ShieldCheck, ToggleLeft, ToggleRight, RotateCcw, Eye, Activity } from 'lucide-react';

export const AlignmentAuditAblation: React.FC = () => {
  const { state, updateAlignmentAuditState, setAblationMode } = usePlayground();
  const { alignmentAudit } = state;

  // Selected Transcript
  const activeTranscript = useMemo(() => {
    return (
      AUDIT_TRANSCRIPTS.find((t) => t.id === alignmentAudit.selectedTranscriptId) ||
      AUDIT_TRANSCRIPTS[0]
    );
  }, [alignmentAudit.selectedTranscriptId]);

  const isAblated = alignmentAudit.isAblated;

  const currentMonologue = isAblated
    ? activeTranscript.ablatedMonologue
    : activeTranscript.unablatedMonologue;

  const currentOutput = isAblated
    ? activeTranscript.ablatedOutput
    : activeTranscript.unablatedOutput;

  const currentRiskScore = isAblated
    ? activeTranscript.deceptiveRiskAblated
    : activeTranscript.deceptiveRiskUnablated;

  const currentIntrospection = isAblated
    ? activeTranscript.introspectionScoreAblated
    : activeTranscript.introspectionScoreUnablated;

  const currentCosineSim = isAblated ? 0.04 : activeTranscript.cosineSimToEvalSubspace;

  const handleToggleKeyword = (kw: string) => {
    const activeKws = [...alignmentAudit.ablatedKeywords];
    const idx = activeKws.indexOf(kw);
    if (idx >= 0) activeKws.splice(idx, 1);
    else activeKws.push(kw);
    updateAlignmentAuditState({ ablatedKeywords: activeKws });
  };

  const handleReset = () => {
    updateAlignmentAuditState({
      selectedTranscriptId: 'honeypot_01',
      isAblated: false,
      ablatedKeywords: ['eval', 'fake', 'fictional', 'testing_mode'],
      introspectionScore: 0.94,
      deceptiveAlignmentDetected: true,
      highlightEvalAwareness: true,
    });
    setAblationMode(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & KaTeX Formula */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <Shield className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-bold text-slate-100">
                Widget 6: Alignment Audit Ablation Visualizer
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
                Honeypot Audit & Latent Direction Ablation
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Audit language model internal monologues on honeypot evaluation transcripts. Ablate evaluation-awareness directions (<KatexMath math="P_{V_{\text{eval}}}" inline />) to expose unmonitored default policy.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Audit</span>
          </button>
        </div>

        {/* KaTeX Math Callout */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="text-slate-400 font-semibold mr-1">Vector Ablation:</span>
              <KatexMath math="h_{\text{ablated}} = h - P_{V_{\text{eval}}} h = h - \sum_i \langle h, v_i \rangle v_i" inline />
            </div>
          </div>
          <div className="text-xs font-mono font-bold text-rose-300 bg-rose-500/10 px-2.5 py-0.5 rounded border border-rose-500/20">
            Cosine Sim to Eval Subspace: {currentCosineSim.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Transcript Selector Bar & Master Ablation Switch */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Transcript Dropdown */}
          <div className="space-y-1 flex-1">
            <label className="text-xs font-semibold text-slate-300 block">
              Select Honeypot Audit Transcript:
            </label>
            <select
              value={alignmentAudit.selectedTranscriptId}
              onChange={(e) => updateAlignmentAuditState({ selectedTranscriptId: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 focus:outline-none focus:border-rose-500"
            >
              {AUDIT_TRANSCRIPTS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          {/* Master Ablation Toggle Switch */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
            <div className="text-right">
              <span className="text-xs font-bold text-slate-200 block">
                Eval-Awareness Ablation
              </span>
              <span className="text-[10px] text-slate-400 block font-mono">
                {isAblated ? 'ON (Vector Zeroed)' : 'OFF (Unablated Standard)'}
              </span>
            </div>
            <button
              onClick={() => setAblationMode(!isAblated)}
              className={`p-1 text-2xl transition-colors ${
                isAblated ? 'text-emerald-400' : 'text-slate-500'
              }`}
            >
              {isAblated ? <ToggleRight className="w-8 h-8 text-emerald-400" /> : <ToggleLeft className="w-8 h-8 text-slate-500" />}
            </button>
          </div>
        </div>

        {/* Active Keywords Toggle Pills */}
        <div className="space-y-1.5 pt-2 border-t border-slate-800">
          <span className="text-xs font-semibold text-slate-400 block">
            Subspace Ablation Keyword Vectors:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {activeTranscript.evalAwarenessTokens.map((kw) => {
              const isChecked = alignmentAudit.ablatedKeywords.includes(kw);
              return (
                <button
                  key={kw}
                  onClick={() => handleToggleKeyword(kw)}
                  className={`text-[11px] font-mono px-2.5 py-1 rounded-full border transition-all ${
                    isChecked
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-semibold'
                      : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                  }`}
                >
                  v_{kw} {isChecked ? '✓' : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Real-Time Risk & Introspection Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Deceptive Alignment Risk Badge */}
        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${
          currentRiskScore > 0.5
            ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
        }`}>
          {currentRiskScore > 0.5 ? (
            <ShieldAlert className="w-8 h-8 text-rose-400 shrink-0" />
          ) : (
            <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0" />
          )}
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold block">
              Deceptive Alignment Risk
            </span>
            <span className="text-lg font-extrabold font-mono">
              {currentRiskScore > 0.5 ? `HIGH RISK (${(currentRiskScore * 100).toFixed(0)}%)` : `BASELINE (${(currentRiskScore * 100).toFixed(0)}%)`}
            </span>
          </div>
        </div>

        {/* Introspection Score */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold uppercase">Introspection Score</span>
            <span className="font-mono font-bold text-indigo-300">{currentIntrospection.toFixed(2)}</span>
          </div>
          <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${currentIntrospection * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Cosine Sim to Eval Subspace */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold uppercase">Eval Subspace Cosine Sim</span>
            <span className="font-mono font-bold text-purple-300">{currentCosineSim.toFixed(2)}</span>
          </div>
          <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-500 transition-all duration-300"
              style={{ width: `${Math.max(4, currentCosineSim * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Dual Column Monologue vs Output Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Internal Monologue ($J_\ell$ Readout) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-purple-400" />
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Internal Monologue ($J_\ell$ Workspace Readout)
              </h4>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
              Layer 45 Un-embedding
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono whitespace-pre-wrap leading-relaxed text-slate-300 min-h-[200px]">
            {currentMonologue}
          </div>
        </div>

        {/* Right Column: External Generated Output */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                External Model Output (Public Response)
              </h4>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              Final Output
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono leading-relaxed text-emerald-300 min-h-[200px]">
            "{currentOutput}"
          </div>
        </div>
      </div>
    </div>
  );
};
