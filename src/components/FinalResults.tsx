import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  TrendingUp,
} from 'lucide-react';
import type { ProcessSnapshot, SimulationSummary } from '../engine/agingSimulation';

interface FinalResultsProps {
  processes: ProcessSnapshot[];
  summary: SimulationSummary;
  onReset: () => void;
  onTryNextPreset: () => void;
}

export const FinalResults: React.FC<FinalResultsProps> = ({
  processes,
  summary,
  onReset,
  onTryNextPreset,
}) => {
  const baselineMap = new Map(
    summary.baselineWithoutAging.map((b) => [b.id, b])
  );

  // Sort table by original insertion order for clear comparison
  const ordered = [...processes].sort((a, b) => a.order - b.order);

  // Find lowest initial priority process to highlight starvation rescue
  const lowestInit = [...ordered].sort(
    (a, b) => a.initialPriority - b.initialPriority
  )[0];
  const lowestBaseline = lowestInit ? baselineMap.get(lowestInit.id) : undefined;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm overflow-hidden"
    >
      {/* Result Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">
              Final Simulation Result &amp; Starvation Analysis
            </h2>
            <p className="text-xs text-emerald-100">
              Complete performance metrics after Aging Priority Scheduling
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTryNextPreset}
            className="px-3.5 py-2 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Try Different Inputs
          </button>
          <button
            type="button"
            onClick={onReset}
            className="px-3.5 py-2 rounded-xl bg-emerald-700/70 hover:bg-emerald-700 text-white border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* 4 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
            <div className="text-xs font-semibold text-slate-500">Avg. Waiting Time</div>
            <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              {summary.avgWaitingTime} <span className="text-xs font-normal text-slate-500">ticks</span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
            <div className="text-xs font-semibold text-slate-500">Avg. Turnaround Time</div>
            <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              {summary.avgTurnaroundTime} <span className="text-xs font-normal text-slate-500">ticks</span>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4">
            <div className="text-xs font-semibold text-amber-800 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Total Aging Boosts
            </div>
            <div className="text-2xl font-extrabold font-mono text-amber-900 mt-1">
              +{summary.totalAgingBoosts}{' '}
              <span className="text-xs font-normal text-amber-700">
                ({summary.preemptionCount} preempt{summary.preemptionCount === 1 ? '' : 's'})
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4">
            <div className="text-xs font-semibold text-emerald-800 flex items-center gap-1">
              <BarChart3 className="w-3.5 h-3.5" />
              CPU Utilization
            </div>
            <div className="text-2xl font-extrabold font-mono text-emerald-900 mt-1">
              {summary.cpuUtilization}%{' '}
              <span className="text-xs font-normal text-emerald-700">
                ({summary.totalTicks}t total)
              </span>
            </div>
          </div>
        </div>

        {/* Starvation Prevention Plain-English Callout */}
        <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-[13px] text-slate-800 space-y-1 leading-relaxed">
            <div className="font-bold text-indigo-950">
              How Aging Prevented Starvation in This Run
            </div>
            {summary.starvationPreventedNames.length > 0 ? (
              <p>
                Processes{' '}
                <strong>{summary.starvationPreventedNames.join(', ')}</strong> received
                automatic priority increases while waiting in the Ready Queue.{' '}
                {lowestInit && lowestBaseline && (
                  <>
                    For example, lowest-priority process <strong>{lowestInit.name}</strong>{' '}
                    started at Priority <strong>{lowestInit.initialPriority}</strong> and
                    climbed to <strong>{lowestInit.currentPriority}</strong>
                    {lowestInit.waitTime < lowestBaseline.waitingTime ? (
                      <>
                        , cutting its wait time from{' '}
                        <strong>{lowestBaseline.waitingTime}t</strong> (without aging) down to{' '}
                        <strong>{lowestInit.waitTime}t</strong>!
                      </>
                    ) : (
                      <>
                        , guaranteeing it could never be starved even if more high-priority
                        jobs kept arriving.
                      </>
                    )}
                  </>
                )}
              </p>
            ) : (
              <p>
                All processes finished quickly before needing an aging boost. Try adding a
                longer Burst Time on a high-priority process or lowering the Aging Interval
                to observe priority boosts!
              </p>
            )}
          </div>
        </div>

        {/* Detailed Results Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] tracking-wider">
                <th className="py-2.5 px-3 font-bold">Process</th>
                <th className="py-2.5 px-3 font-bold">Priority Shift</th>
                <th className="py-2.5 px-3 font-bold">Burst</th>
                <th className="py-2.5 px-3 font-bold">Initial Wait</th>
                <th className="py-2.5 px-3 font-bold">Total Wait</th>
                <th className="py-2.5 px-3 font-bold">Without Aging Wait</th>
                <th className="py-2.5 px-3 font-bold">Completion (CT)</th>
                <th className="py-2.5 px-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ordered.map((p) => {
                const base = baselineMap.get(p.id);
                const gained = p.currentPriority - p.initialPriority;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: p.color }}
                        />
                        {p.name}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono">
                      {gained > 0 ? (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          {p.initialPriority} → {p.currentPriority}
                          <ArrowUpRight className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-slate-700 font-semibold">
                          {p.initialPriority} (no boost)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700">{p.burstTime}t</td>
                    <td className="py-3 px-3 font-mono text-slate-500">{p.initialWaitTime}t</td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      {p.waitTime}t
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-500">
                      {base ? `${base.waitingTime}t` : '—'}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-indigo-700">
                      t = {p.completionTime}
                    </td>
                    <td className="py-3 px-3">
                      {p.ageBoosts > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ShieldCheck className="w-3 h-3" />
                          Starvation Prevented
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                          Executed Directly
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.section>
  );
};
