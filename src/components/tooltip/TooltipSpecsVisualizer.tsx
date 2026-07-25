import React, { useState, useEffect } from 'react';
import { useTooltip } from '../../context/TooltipContext';
import {
  Shield,
  Clock,
  Layers,
  RefreshCw,
  Eye,
  Lock,
  Terminal,
  Play,
  MousePointer,
} from 'lucide-react';
import { FormattedText } from '../textbook/FormattedText';

export const TooltipSpecsVisualizer: React.FC = () => {
  const {
    activeChain,
    closeAllTooltips,
    showCorridorOverlay,
    setShowCorridorOverlay,
    hoverDelayMs,
    setHoverDelayMs,
    onTermHover,
  } = useTooltip();

  const [lockDelayMs, setLockDelayMs] = useState<number>(500);
  const [escapePressed, setEscapePressed] = useState<boolean>(false);
  const [eventLogs, setEventLogs] = useState<
    Array<{ id: string; time: string; msg: string; type: 'info' | 'warn' | 'success' }>
  >([]);

  const logEvent = (msg: string, type: 'info' | 'warn' | 'success' = 'info') => {
    const time = new Date().toLocaleTimeString();
    setEventLogs((prev) => [
      { id: Math.random().toString(), time, msg, type },
      ...prev.slice(0, 49),
    ]);
  };

  // Keyboard ESC Listener detector
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEscapePressed(true);
        logEvent('Escape key pressed: Active tooltip chain dismissed.', 'warn');
        setTimeout(() => setEscapePressed(false), 1200);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Launch pre-configured 4-Level Chain Test
  const launchFourLevelChainTest = (e: React.MouseEvent<HTMLButtonElement>) => {
    closeAllTooltips();
    const rect = e.currentTarget.getBoundingClientRect();
    logEvent('Launching 4-Level Nested Tooltip Chain Test...', 'info');
    onTermHover('global_workspace', rect);
  };

  // Launch 3-Cycle Graph Test (A -> B -> C -> A)
  const launchGraphCycleTest = (e: React.MouseEvent<HTMLButtonElement>) => {
    closeAllTooltips();
    const rect = e.currentTarget.getBoundingClientRect();
    logEvent('Launching Graph Cycle Test (Global Workspace -> Residual Stream -> J-Lens -> Global Workspace)...', 'warn');
    onTermHover('global_workspace', rect);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header & Specs Overview */}
      <div className="border-b border-slate-800 pb-6 space-y-2">
        <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs">
          <Shield className="w-4 h-4" />
          <span>PARADOX INTERACTIVE UX ENGINE SPECIFICATION</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-100">
          Grand-Strategy Nested Tooltip Specs Visualizer
        </h2>
        <p className="text-sm text-slate-400">
          Interactive test harness verifying 300ms hover delay, 500ms auto-locking, SVG safe corridors, 4-level depth soft-capping, and graph cycle detection.
        </p>
      </div>

      {/* Control Panel Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Timer & Lock Configurator */}
        <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 space-y-4">
          <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>1. Hover & Lock Timing Controls</span>
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                <span>Hover Trigger Delay</span>
                <span className="font-mono text-indigo-400 font-semibold">{hoverDelayMs} ms</span>
              </div>
              <input
                type="range"
                min={100}
                max={1000}
                step={50}
                value={hoverDelayMs}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setHoverDelayMs(val);
                  logEvent(`Set hover delay timer to ${val}ms`, 'info');
                }}
                className="w-full accent-indigo-500 bg-slate-800 rounded-lg h-2 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                <span>Auto-Lock Progress Duration</span>
                <span className="font-mono text-amber-400 font-semibold">{lockDelayMs} ms</span>
              </div>
              <input
                type="range"
                min={100}
                max={1000}
                step={50}
                value={lockDelayMs}
                onChange={(e) => setLockDelayMs(Number(e.target.value))}
                className="w-full accent-amber-500 bg-slate-800 rounded-lg h-2 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* 2. Safe Corridor & Event Listeners */}
        <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 space-y-4">
          <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2">
            <Eye className="w-4 h-4 text-indigo-400" />
            <span>2. Corridor Overlay & Event Listeners</span>
          </h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-lg bg-slate-800/60 border border-slate-700/60 cursor-pointer hover:bg-slate-800">
              <div className="space-y-0.5">
                <span className="text-xs font-medium text-slate-200 block">SVG Safe Corridor Polygon Overlay</span>
                <span className="text-[11px] text-slate-400">Renders semi-transparent corridor connecting trigger to card</span>
              </div>
              <input
                type="checkbox"
                checked={showCorridorOverlay}
                onChange={(e) => {
                  setShowCorridorOverlay(e.target.checked);
                  logEvent(`Safe corridor SVG debug overlay: ${e.target.checked ? 'ENABLED' : 'DISABLED'}`, 'info');
                }}
                className="rounded accent-indigo-500 w-4 h-4 cursor-pointer"
              />
            </label>

            <div
              className={`p-3 rounded-lg border text-xs flex items-center justify-between transition-all ${
                escapePressed
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-800/40 border-slate-700/50 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2">
                <kbd className="px-2 py-0.5 bg-slate-900 rounded font-mono text-slate-200 border border-slate-700">
                  Escape
                </kbd>
                <span>Key Dismiss Listener</span>
              </span>
              <span className="font-mono font-semibold">
                {escapePressed ? 'DISMISSED!' : 'Listening...'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Interactive Depth Cap & Cycle Demos */}
      <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-6 space-y-6">
        <h3 className="text-base font-semibold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-3">
          <Layers className="w-5 h-5 text-indigo-400" />
          <span>3. Interactive Test Suite Launchers</span>
        </h3>

        {/* Live Term Hover Playground Area */}
        <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Interactive Term Hover Playground
            </h4>
            <span className="text-[11px] text-indigo-400 font-mono flex items-center gap-1">
              <MousePointer className="w-3.5 h-3.5" />
              Hover terms to trigger tooltips
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Hover over terms below to launch nested tooltip chains. Test nesting down to{' '}
            <strong className="text-amber-300">Depth 3 (4 levels total)</strong> or trigger circular references.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <FormattedText text="Root Level: [term:global_workspace|Global Workspace (Depth 0)]" />
            <FormattedText text="[term:residual_stream|Residual Stream]" />
            <FormattedText text="[term:j_lens|Jacobian Logit Lens]" />
            <FormattedText text="[term:excess_kurtosis|Excess Kurtosis]" />
            <FormattedText text="[term:concept_swap|Concept Swap]" />
            <FormattedText text="[term:eval_awareness|Eval Awareness]" />
          </div>
        </div>

        {/* Preset Launchers */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider">
            Automated Scenario Launchers
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={launchFourLevelChainTest}
              className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 hover:bg-slate-800 text-left transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between text-slate-100 font-semibold text-xs">
                <span className="flex items-center gap-2">
                  <Play className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
                  <span>Launch 4-Level Chain Test</span>
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 font-mono">
                  Depth 0 ➔ 3
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Spawns root tooltip for Global Workspace. Open child tooltips down to Depth 3 to verify soft-capping behavior.
              </p>
            </button>

            <button
              onClick={launchGraphCycleTest}
              className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 hover:bg-slate-800 text-left transition-all space-y-2 group"
            >
              <div className="flex items-center justify-between text-slate-100 font-semibold text-xs">
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-amber-400 group-hover:rotate-180 transition-transform duration-500" />
                  <span>Launch Graph Cycle Test</span>
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-mono">
                  A ➔ B ➔ C ➔ A
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Tests circular reference detection (Global Workspace ➔ Residual Stream ➔ J-Lens ➔ Global Workspace).
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Active Chain Depth Stack & Event Log */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Active Chain Inspector */}
        <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Active Chain Depth Inspector ({activeChain.length}/4)</span>
            </h3>
            <button
              onClick={() => {
                closeAllTooltips();
                logEvent('Cleared active tooltip chain.', 'info');
              }}
              className="text-[11px] text-slate-400 hover:text-white underline font-mono"
            >
              Clear Chain
            </button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {activeChain.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-6 text-center">
                No active tooltips in chain. Hover over a term above to open.
              </p>
            ) : (
              activeChain.map((inst) => (
                <div
                  key={inst.id}
                  className={`p-3 rounded-lg border text-xs flex items-center justify-between transition-all ${
                    inst.hasCycle
                      ? 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                      : inst.depth === 3
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-slate-900 border border-slate-700 flex-shrink-0">
                      L{inst.depth}
                    </span>
                    <span className="font-semibold truncate">{inst.node.title}</span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {inst.hasCycle && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-rose-500/20 text-rose-300 rounded font-semibold flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 text-rose-400" />
                        Cycle!
                      </span>
                    )}
                    {inst.depth === 3 && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-amber-500/20 text-amber-300 rounded font-semibold">
                        Max Depth
                      </span>
                    )}
                    {inst.isLocked && <Lock className="w-3.5 h-3.5 text-indigo-400" />}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Interaction Log Console */}
        <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span>Event Interaction Console</span>
            </h3>
            <button
              onClick={() => setEventLogs([])}
              className="text-[11px] text-slate-400 hover:text-white underline font-mono"
            >
              Clear Console
            </button>
          </div>

          <div className="font-mono text-[11px] space-y-1.5 max-h-60 overflow-y-auto bg-slate-950 p-3 rounded-lg border border-slate-800">
            {eventLogs.length === 0 ? (
              <p className="text-slate-600 italic">No events logged yet. Hover over terms to test.</p>
            ) : (
              eventLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-2">
                  <span className="text-slate-500 flex-shrink-0">[{log.time}]</span>
                  <span
                    className={
                      log.type === 'warn'
                        ? 'text-amber-400'
                        : log.type === 'success'
                        ? 'text-emerald-400'
                        : 'text-slate-300'
                    }
                  >
                    {log.msg}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
