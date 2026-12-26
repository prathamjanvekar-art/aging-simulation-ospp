import React, { useEffect, useRef } from 'react';
import { ArrowUpCircle, CheckCircle2, Play, ScrollText, Zap } from 'lucide-react';
import type { SimEvent } from '../engine/agingSimulation';

interface EventLogProps {
  events: SimEvent[];
  currentTick: number;
}

export const EventLog: React.FC<EventLogProps> = ({ events, currentTick }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events.length]);

  const getBadge = (ev: SimEvent) => {
    switch (ev.type) {
      case 'aged':
        return {
          icon: <ArrowUpCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />,
          pill: 'bg-amber-100 text-amber-800',
          label: 'AGED',
        };
      case 'preempted':
        return {
          icon: <Zap className="w-3.5 h-3.5 text-rose-600 shrink-0" />,
          pill: 'bg-rose-100 text-rose-800',
          label: 'PREEMPT',
        };
      case 'completed':
        return {
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />,
          pill: 'bg-emerald-100 text-emerald-800',
          label: 'DONE',
        };
      default:
        return {
          icon: <Play className="w-3.5 h-3.5 text-indigo-600 shrink-0" />,
          pill: 'bg-indigo-100 text-indigo-800',
          label: 'CPU',
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Step-by-Step Algorithm Log
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-500">
          {events.length} event{events.length === 1 ? '' : 's'}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="max-h-52 overflow-y-auto custom-scrollbar space-y-1.5 pr-1"
      >
        {events.map((ev) => {
          const badge = getBadge(ev);
          const isCurrent = ev.tick === currentTick;
          return (
            <div
              key={ev.id}
              className={`flex items-start gap-2.5 px-3 py-2 rounded-xl text-xs border transition-colors ${
                isCurrent
                  ? 'bg-indigo-50/70 border-indigo-200 text-slate-900'
                  : 'bg-slate-50/60 border-slate-100 text-slate-700'
              }`}
            >
              <span className="font-mono text-[11px] font-bold text-slate-500 shrink-0 mt-0.5 w-8">
                t={ev.tick}
              </span>
              {badge.icon}
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${badge.pill}`}
              >
                {badge.label}
              </span>
              <span className="leading-relaxed">{ev.message}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
