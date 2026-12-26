import React, { useState } from 'react';
import { AlertTriangle, ArrowUpCircle, BookOpen, ChevronDown, ChevronUp, PlayCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export const IntroBanner: React.FC = () => {
  const [expanded, setExpanded] = useState(true);

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      <div className="px-5 py-3.5 flex items-center justify-between gap-4 bg-gradient-to-r from-slate-50 to-indigo-50/40 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              What is Aging in Operating Systems?
            </h2>
            <p className="text-xs text-slate-600">
              Simple guide to understanding starvation and how Aging fixes it
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {expanded ? (
            <>
              Hide Guide <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              Show Guide <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 p-4">
                <div className="flex items-center gap-2 text-rose-700 font-semibold text-sm mb-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  1. The Problem: Starvation
                </div>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  In normal Priority Scheduling, the CPU always picks the highest-priority process.
                  Low-priority processes can keep getting pushed back and wait indefinitely — this is
                  called <strong>Starvation</strong>.
                </p>
              </div>

              <div className="rounded-xl bg-amber-50/60 border border-amber-200/70 p-4">
                <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm mb-1.5">
                  <ArrowUpCircle className="w-4 h-4 shrink-0" />
                  2. The Solution: Aging
                </div>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  <strong>Aging</strong> gradually increases a waiting process&apos;s priority every few
                  time units spent in the Ready Queue. Eventually, its priority becomes high enough
                  to run, guaranteeing <strong>zero starvation</strong>.
                </p>
              </div>

              <div className="rounded-xl bg-indigo-50/60 border border-indigo-200/70 p-4">
                <div className="flex items-center gap-2 text-indigo-800 font-semibold text-sm mb-1.5">
                  <PlayCircle className="w-4 h-4 shrink-0" />
                  3. How to Use This Simulator
                </div>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  Add processes with <strong>Name, Priority, Wait Time,</strong> and{' '}
                  <strong>Burst Time</strong> (or try a preset), then click{' '}
                  <strong>Execute Simulation</strong>. Watch priorities climb and check the{' '}
                  <strong>Final Result</strong> below!
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
