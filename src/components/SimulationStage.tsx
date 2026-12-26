import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowUp,
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  ShieldCheck,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react';
import type { ProcessSnapshot, SimulationConfig, SimulationStep } from '../engine/agingSimulation';

interface SimulationStageProps {
  step: SimulationStep | null;
  totalTicks: number;
  config: SimulationConfig;
  isPlaying: boolean;
}

export const SimulationStage: React.FC<SimulationStageProps> = ({
  step,
  totalTicks,
  config,
  isPlaying,
}) => {
  if (!step) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
        <Cpu className="w-10 h-10 text-slate-300 mx-auto" />
        <h3 className="text-base font-bold text-slate-800">No Processes to Simulate</h3>
        <p className="text-sm text-slate-500">
          Add at least one process on the left or pick a preset scenario to begin.
        </p>
      </div>
    );
  }

  const processMap = new Map<string, ProcessSnapshot>(
    step.processes.map((p) => [p.id, p])
  );
  const runningProc = step.runningId ? processMap.get(step.runningId) ?? null : null;
  const readyProcs = step.readyQueueIds
    .map((id) => processMap.get(id))
    .filter((p): p is ProcessSnapshot => Boolean(p));
  const completedProcs = step.completedIds
    .map((id) => processMap.get(id))
    .filter((p): p is ProcessSnapshot => Boolean(p));

  const totalBoostsSoFar = step.processes.reduce((sum, p) => sum + p.ageBoosts, 0);
  const agedNow = step.processes.filter((p) => p.justAged);
  const preemptEvent = step.events.find((e) => e.type === 'preempted');
  const completedEvent = step.events.find((e) => e.type === 'completed');
  const allDone = completedProcs.length === step.processes.length;
  const progressPct = totalTicks > 0 ? Math.round((step.tick / totalTicks) * 100) : 0;

  // Determine the clearest plain-English banner for the current step
  let bannerStyle = 'bg-slate-50 border-slate-200 text-slate-800';
  let bannerTitle = 'Ready to Run';
  let bannerText = step.events[0]?.message ?? 'Simulation ready.';

  if (allDone) {
    bannerStyle = 'bg-emerald-50 border-emerald-200 text-emerald-900';
    bannerTitle = 'Simulation Complete';
    bannerText = `All ${step.processes.length} processes finished in ${step.tick} ticks with ${totalBoostsSoFar} aging boost(s) preventing starvation.`;
  } else if (preemptEvent) {
    bannerStyle = 'bg-amber-50 border-amber-300 text-amber-950';
    bannerTitle = 'Starvation Prevented — CPU Preemption!';
    bannerText = preemptEvent.message;
  } else if (agedNow.length > 0) {
    bannerStyle = 'bg-amber-50/80 border-amber-200 text-amber-950';
    bannerTitle = `Aging Triggered (+${config.priorityBoost} Priority Boost)`;
    bannerText = `${agedNow.map((p) => `${p.name} (${p.currentPriority - config.priorityBoost}→${p.currentPriority})`).join(', ')} gained priority from waiting.`;
  } else if (completedEvent) {
    bannerStyle = 'bg-indigo-50 border-indigo-200 text-indigo-950';
    bannerTitle = 'Process Completed';
    bannerText = step.events.map((e) => e.message).join(' ');
  } else if (step.tick > 0 && runningProc) {
    bannerStyle = 'bg-indigo-50/60 border-indigo-200/80 text-slate-900';
    bannerTitle = `Tick ${step.tick}: CPU Executing ${runningProc.name}`;
    bannerText = `${runningProc.name} used 1 CPU tick (${runningProc.remainingTime} remaining). Waiting processes aged +1 tick.`;
  }

  return (
    <div className="space-y-4">
      {/* Live Telemetry Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-mono flex items-center gap-2 shadow-xs">
              <Timer className="w-4 h-4 text-indigo-300" />
              <span className="text-xs text-slate-300">CLOCK</span>
              <motion.span
                key={step.tick}
                initial={{ y: -6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-base font-bold text-white"
              >
                t = {step.tick}
              </motion.span>
              <span className="text-xs text-slate-400">/ {totalTicks}</span>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500">Progress</div>
              <div className="text-sm font-bold text-slate-900">{progressPct}% Complete</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center gap-1.5">
              <ArrowUp className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-xs font-semibold text-amber-900">
                Aging Boosts: <strong className="font-mono">{totalBoostsSoFar}</strong>
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-xs font-semibold text-emerald-900">
                Done: <strong className="font-mono">{completedProcs.length}/{step.processes.length}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Overall simulation progress bar */}
        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-emerald-500"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>

        {/* Step Narrative Callout */}
        <motion.div
          key={`banner-${step.tick}`}
          initial={{ opacity: 0.6, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={`rounded-xl border px-4 py-3 flex items-start gap-3 ${bannerStyle}`}
        >
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-wide opacity-80">
              {bannerTitle}
            </div>
            <p className="text-xs sm:text-sm font-medium mt-0.5 leading-snug">
              {bannerText}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Main 2-Column Stage: CPU Core + Live Ready Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* CPU CORE */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  runningProc
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Activity className={`w-4 h-4 ${isPlaying && runningProc ? 'animate-pulse' : ''}`} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">CPU Core</h3>
                <p className="text-[11px] text-slate-500">
                  {runningProc ? 'Currently executing highest priority' : 'Execution finished'}
                </p>
              </div>
            </div>
            {runningProc && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                RUNNING
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {runningProc ? (
              <motion.div
                key={runningProc.id}
                initial={{ scale: 0.94, opacity: 0, y: 8 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: -8 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="rounded-2xl border-2 p-4 space-y-4 relative overflow-hidden"
                style={{
                  borderColor: runningProc.color,
                  backgroundColor: `${runningProc.color}0D`,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: runningProc.color }}
                      />
                      <span className="text-base font-extrabold text-slate-900">
                        {runningProc.name}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      Initial Priority: <strong>{runningProc.initialPriority}</strong>
                      {runningProc.ageBoosts > 0 && (
                        <span className="ml-2 text-amber-700 font-semibold">
                          (+{runningProc.ageBoosts * config.priorityBoost} from aging)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-xs"
                      style={{ backgroundColor: runningProc.color }}
                    >
                      Priority {runningProc.currentPriority}
                    </span>
                  </div>
                </div>

                {preemptEvent && preemptEvent.processId === runningProc.id && (
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-600" />
                    Rescued via Aging Preemption!
                  </motion.div>
                )}

                {/* Burst progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>CPU Burst Progress</span>
                    <span className="font-mono">
                      {runningProc.burstTime - runningProc.remainingTime} / {runningProc.burstTime} ticks
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-white border border-slate-200 overflow-hidden p-0.5">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: runningProc.color }}
                      animate={{
                        width: `${
                          ((runningProc.burstTime - runningProc.remainingTime) /
                            runningProc.burstTime) *
                          100
                        }%`,
                      }}
                      transition={{ duration: 0.22 }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                    <span>Total Waited: {runningProc.waitTime}u</span>
                    <span>Remaining: {runningProc.remainingTime}u</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="cpu-idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center space-y-2"
              >
                <ShieldCheck className="w-9 h-9 text-emerald-600 mx-auto" />
                <div className="text-sm font-bold text-emerald-900">
                  CPU Idle — All Jobs Completed!
                </div>
                <p className="text-xs text-emerald-700">
                  Zero starvation! Review the Final Result &amp; comparison below.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Completed Tray */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
              <span>Completed Processes</span>
              <span className="font-mono text-slate-400">
                {completedProcs.length} / {step.processes.length}
              </span>
            </div>
            {completedProcs.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic">
                Completed processes will collect here...
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                <AnimatePresence>
                  {completedProcs.map((cp) => (
                    <motion.span
                      key={cp.id}
                      initial={{ scale: 0.75, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {cp.name.split(' ')[0]}
                      <span className="font-mono text-[10px] text-emerald-700">
                        CT:{cp.completionTime}
                      </span>
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* READY QUEUE (LIVE ANIMATED REORDERING) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Ready Queue (Sorted by Live Priority)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Waiting processes climb automatically every {config.agingInterval} tick
                  {config.agingInterval > 1 ? 's' : ''} (+{config.priorityBoost} priority)
                </p>
              </div>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
              {readyProcs.length} waiting
            </span>
          </div>

          {readyProcs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-12 px-4 text-center">
              <p className="text-xs font-medium text-slate-500">
                {allDone
                  ? 'Ready Queue is empty — all processes have finished!'
                  : 'No processes currently waiting in the Ready Queue.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <AnimatePresence>
                {readyProcs.map((proc, index) => {
                  const agePct = (proc.ageProgress / config.agingInterval) * 100;
                  const boostedTotal = proc.currentPriority - proc.initialPriority;

                  return (
                    <motion.div
                      key={proc.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: proc.justAged ? 1.015 : 1,
                      }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{
                        layout: { type: 'spring', stiffness: 340, damping: 28 },
                        duration: 0.22,
                      }}
                      className={`rounded-xl border p-3.5 transition-colors relative ${
                        proc.justAged
                          ? 'bg-amber-50/90 border-amber-400 ring-2 ring-amber-400/30 shadow-sm'
                          : proc.justPreempted
                            ? 'bg-indigo-50/70 border-indigo-300'
                            : 'bg-slate-50/70 border-slate-200/90'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                            #{index + 1}
                          </span>
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: proc.color }}
                          />
                          <span className="text-sm font-bold text-slate-900 truncate">
                            {proc.name}
                          </span>

                          {proc.justAged && (
                            <motion.span
                              initial={{ scale: 0.6, y: 4 }}
                              animate={{ scale: 1, y: 0 }}
                              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold shadow-xs"
                            >
                              <Flame className="w-3 h-3" />
                              +{config.priorityBoost} AGED!
                            </motion.span>
                          )}

                          {proc.justPreempted && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                              Preempted
                            </span>
                          )}
                        </div>

                        {/* Priority badge showing initial -> current */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono">
                            <span className="text-slate-400">Prio:</span>
                            {boostedTotal > 0 ? (
                              <>
                                <span className="text-slate-400 line-through">
                                  {proc.initialPriority}
                                </span>
                                <span className="text-amber-600 font-extrabold flex items-center">
                                  {proc.currentPriority}
                                  <ArrowUp className="w-3 h-3 ml-0.5" />
                                </span>
                              </>
                            ) : (
                              <span className="font-bold text-slate-900">
                                {proc.currentPriority}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Aging Meter + Wait/Burst Stats */}
                      <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                        <div className="sm:col-span-7 space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-slate-600">
                              Next Priority Boost Meter
                            </span>
                            <span className="font-mono font-semibold text-amber-700">
                              {proc.justAged
                                ? `Boosted! (0/${config.agingInterval})`
                                : `${proc.ageProgress}/${config.agingInterval} ticks`}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-white border border-slate-200 overflow-hidden">
                            <motion.div
                              className={`h-full rounded-full ${
                                proc.justAged
                                  ? 'bg-amber-500'
                                  : 'bg-gradient-to-r from-amber-400 to-orange-500'
                              }`}
                              animate={{
                                width: proc.justAged ? '100%' : `${agePct}%`,
                              }}
                              transition={{ duration: 0.2 }}
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-5 flex items-center justify-end gap-2 text-[11px] font-mono text-slate-600">
                          <span className="px-2 py-1 rounded-md bg-white border border-slate-200">
                            Wait: <strong>{proc.waitTime}u</strong>
                          </span>
                          <span className="px-2 py-1 rounded-md bg-white border border-slate-200">
                            Rem: <strong>{proc.remainingTime}/{proc.burstTime}</strong>
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
