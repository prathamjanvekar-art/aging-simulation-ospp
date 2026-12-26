import React from 'react';
import { Cpu, GraduationCap, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/15">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Aging Simulation
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
                <Sparkles className="w-3 h-3" />
                OSPP Lab ESA
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Interactive Priority Scheduling &amp; Starvation Prevention Visualizer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto bg-slate-800/80 border border-slate-700/80 rounded-xl px-3.5 py-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-white leading-tight">
              Pratham Janvekar
            </div>
            <div className="text-[11px] font-mono text-slate-300 leading-tight mt-0.5">
              SRN: 02FE24BCS087
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
