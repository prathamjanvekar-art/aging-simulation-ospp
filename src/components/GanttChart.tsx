import React from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import type { GanttSegment } from '../engine/agingSimulation';

interface GanttChartProps {
  segments: GanttSegment[];
  totalExpectedTicks: number;
  currentTick: number;
}

export const GanttChart: React.FC<GanttChartProps> = ({
  segments,
  totalExpectedTicks,
  currentTick,
}) => {
  const safeTotal = Math.max(1, totalExpectedTicks);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Live CPU Gantt Chart Timeline
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Elapsed: {currentTick} / {totalExpectedTicks} ticks
        </span>
      </div>

      <div className="overflow-x-auto custom-scrollbar pb-1">
        <div className="min-w-[520px]">
          {/* Timeline track */}
          <div className="h-14 w-full rounded-xl bg-slate-100 border border-slate-200/80 p-1 flex items-center relative overflow-hidden">
            {segments.length === 0 ? (
              <div className="w-full text-center text-xs text-slate-400 font-medium">
                Click &ldquo;Execute Simulation&rdquo; or &ldquo;Step&rdquo; to watch CPU execution blocks appear here
              </div>
            ) : (
              segments.map((seg, idx) => {
                const widthPct = ((seg.end - seg.start) / safeTotal) * 100;
                return (
                  <motion.div
                    key={`${seg.processId}-${seg.start}-${idx}`}
                    initial={{ scaleX: 0, opacity: 0.4 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: seg.color,
                      transformOrigin: 'left center',
                    }}
                    title={`${seg.name}: t=${seg.start} to t=${seg.end} (Priority ${seg.priority})`}
                    className="h-full rounded-lg mx-0.5 first:ml-0 last:mr-0 flex flex-col items-center justify-center text-white px-1 overflow-hidden shadow-xs border border-white/25"
                  >
                    <span className="text-[11px] font-bold truncate max-w-full leading-tight">
                      {seg.name.split(' ')[0]}
                    </span>
                    <span className="text-[10px] font-mono opacity-90 leading-tight">
                      {seg.start}–{seg.end}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Tick scale markers */}
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1.5 px-1">
            <span>t = 0</span>
            <span>t = {Math.floor(safeTotal / 4)}</span>
            <span>t = {Math.floor(safeTotal / 2)}</span>
            <span>t = {Math.floor((safeTotal * 3) / 4)}</span>
            <span>t = {safeTotal}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
