import React from 'react';
import { usePlayground } from '../../context/PlaygroundContext';
import { ActiveWidgetTab } from '../../types/playground';
import { JLensSliceExplorer } from './JLensSliceExplorer';
import { JacobianPipeline } from './JacobianPipeline';
import { ConceptSwapSimulator } from './ConceptSwapSimulator';
import { LayerIgnitionCKA } from './LayerIgnitionCKA';
import { JSpaceCapacitySimulator } from './JSpaceCapacitySimulator';
import { AlignmentAuditAblation } from './AlignmentAuditAblation';
import { KatexMath } from '../textbook/KatexMath';
import { Grid, Cpu, Zap, Activity, Layers, Shield, Sliders } from 'lucide-react';

export const PlaygroundLayout: React.FC = () => {
  const { state, setActiveWidget } = usePlayground();
  const { activeWidget } = state;

  const widgetCards: Array<{
    id: ActiveWidgetTab;
    title: string;
    subtitle: string;
    icon: React.ElementType;
    mathFormula: string;
    color: string;
    badge: string;
  }> = [
    {
      id: 'j_lens',
      title: '1. J-Lens Slice',
      subtitle: 'Logit rank heatmap matrix across positions & layers',
      icon: Grid,
      mathFormula: '\\text{lens}(h_\\ell) = \\text{softmax}(W_U \\cdot \\text{LayerNorm}(h_\\ell))',
      color: 'from-indigo-500/20 to-sky-500/10 border-indigo-500/30 text-indigo-300',
      badge: 'Positions × Layers',
    },
    {
      id: 'jacobian_pipeline',
      title: '2. Jacobian Vector',
      subtitle: 'First-order downstream logit shift projection',
      icon: Cpu,
      mathFormula: 'J_\\ell = \\frac{\\partial h_{\\text{final}}}{\\partial h_\\ell}',
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300',
      badge: 'Linear Perturbation',
    },
    {
      id: 'concept_swap',
      title: '3. Concept Swap',
      subtitle: 'Vector arithmetic & introspective thought injection',
      icon: Zap,
      mathFormula: 'h_{\\text{mod}} = h - \\alpha v_{\\text{src}} + \\alpha v_{\\text{tgt}}',
      color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300',
      badge: 'Subspace Steering',
    },
    {
      id: 'layer_ignition',
      title: '4. Layer Ignition',
      subtitle: '100x100 CKA similarity & sharp phase transitions',
      icon: Activity,
      mathFormula: '\\text{CKA}(X_i, X_j) = \\frac{\\|X_j^T X_i\\|_F^2}{\\|X_i^T X_i\\|_F \\|X_j^T X_j\\|_F}',
      color: 'from-purple-500/20 to-indigo-500/10 border-purple-500/30 text-purple-300',
      badge: 'CKA & Ignition',
    },
    {
      id: 'j_space_capacity',
      title: '5. J-Space Capacity',
      subtitle: '~25 vector occupancy limit & categorical eviction',
      icon: Layers,
      mathFormula: '\\sum_{i=1}^K \\mathbb{I}(\\kappa(v_i) > 3.0) \\le 25',
      color: 'from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-blue-300',
      badge: 'Capacity Ceiling',
    },
    {
      id: 'alignment_audit',
      title: '6. Alignment Audit',
      subtitle: 'Honeypot evaluation audit & eval-awareness ablation',
      icon: Shield,
      mathFormula: 'h_{\\text{ablated}} = h - P_{V_{\\text{eval}}} h',
      color: 'from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-300',
      badge: 'Safety Ablation',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Playground Top Title & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-100 flex items-center gap-2.5">
            <Sliders className="w-6 h-6 text-indigo-400" />
            <span>Gears-Level Interactive Visual Playground</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Interactive visual simulations demonstrating Anthropic's July 2026 findings on Global Workspace dynamics, Jacobian un-embedding lenses, concept vector steering, and alignment audit ablations.
          </p>
        </div>
      </div>

      {/* 6-Widget Card Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {widgetCards.map((card) => {
          const Icon = card.icon;
          const isActive = activeWidget === card.id;

          return (
            <button
              key={card.id}
              onClick={() => setActiveWidget(card.id)}
              className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between gap-3 ${
                isActive
                  ? `bg-gradient-to-br ${card.color} shadow-lg ring-2 ring-indigo-500/50 scale-[1.01]`
                  : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/60 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`p-2 rounded-xl bg-slate-950/80 ${isActive ? 'text-white' : 'text-slate-400'}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{card.title}</h3>
                    <span className="text-[10px] text-slate-400 font-medium block truncate max-w-[180px]">
                      {card.subtitle}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-950/60 border border-slate-800 text-slate-300">
                  {card.badge}
                </span>
              </div>

              {/* KaTeX Math Formula Preview */}
              <div className="pt-2 border-t border-slate-800/60 text-center">
                <KatexMath math={card.mathFormula} inline className="text-[11px] font-mono text-slate-300" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Widget Renderer Box */}
      <div className="bg-slate-950/40 border border-slate-800/80 rounded-3xl p-6 min-h-[500px]">
        {activeWidget === 'j_lens' && <JLensSliceExplorer />}
        {activeWidget === 'jacobian_pipeline' && <JacobianPipeline />}
        {activeWidget === 'concept_swap' && <ConceptSwapSimulator />}
        {activeWidget === 'layer_ignition' && <LayerIgnitionCKA />}
        {activeWidget === 'j_space_capacity' && <JSpaceCapacitySimulator />}
        {activeWidget === 'alignment_audit' && <AlignmentAuditAblation />}
      </div>
    </div>
  );
};
