import React, { useState } from 'react';
import {
  FastForward,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Settings2,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import {
  PRESET_SCENARIOS,
  type PresetScenario,
  type ProcessInput,
  type SimulationConfig,
} from '../engine/agingSimulation';

interface ControlPanelProps {
  processes: ProcessInput[];
  config: SimulationConfig;
  activePresetId: string | null;
  isPlaying: boolean;
  hasStarted: boolean;
  isFinished: boolean;
  canStepBack: boolean;
  canStepForward: boolean;
  speedMs: number;
  onAddProcess: (proc: Omit<ProcessInput, 'id' | 'color'>) => void;
  onRemoveProcess: (id: string) => void;
  onSelectPreset: (preset: PresetScenario) => void;
  onUpdateConfig: (next: SimulationConfig) => void;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onResetPlayback: () => void;
  onClearAll: () => void;
  onChangeSpeed: (ms: number) => void;
  onJumpToEnd: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  processes,
  config,
  activePresetId,
  isPlaying,
  hasStarted,
  isFinished,
  canStepBack,
  canStepForward,
  speedMs,
  onAddProcess,
  onRemoveProcess,
  onSelectPreset,
  onUpdateConfig,
  onTogglePlay,
  onStepForward,
  onStepBack,
  onResetPlayback,
  onClearAll,
  onChangeSpeed,
  onJumpToEnd,
}) => {
  const [name, setName] = useState('');
  const [priority, setPriority] = useState('3');
  const [waitTime, setWaitTime] = useState('0');
  const [burstTime, setBurstTime] = useState('4');
  const [error, setError] = useState<string | null>(null);

  const suggestedName = `P${processes.length + 1}`;
  const isLocked = isPlaying || hasStarted;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    const pNum = Number(priority);
    const wNum = Number(waitTime);
    const bNum = Number(burstTime);

    if (!Number.isFinite(pNum) || pNum < 1 || pNum > 99) {
      setError('Priority must be between 1 and 99.');
      return;
    }
    if (!Number.isFinite(wNum) || wNum < 0 || wNum > 50) {
      setError('Wait Time must be between 0 and 50.');
      return;
    }
    if (!Number.isFinite(bNum) || bNum < 1 || bNum > 30) {
      setError('Burst Time must be between 1 and 30.');
      return;
    }

    setError(null);
    onAddProcess({
      name: name.trim() || suggestedName,
      priority: Math.floor(pNum),
      waitTime: Math.floor(wNum),
      burstTime: Math.floor(bNum),
    });
    setName('');
  };

  return (
    <div className="space-y-4">
      {/* Execution Controls Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Execution Controls</h2>
            <p className="text-xs text-slate-500">
              Run continuously or step tick-by-tick
            </p>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 text-[11px] font-semibold">
            {[
              { label: '0.5×', ms: 1600 },
              { label: '1×', ms: 950 },
              { label: '2×', ms: 480 },
              { label: '4×', ms: 220 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => onChangeSpeed(opt.ms)}
                className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                  speedMs === opt.ms
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            disabled={processes.length === 0}
            onClick={onTogglePlay}
            className={`w-full py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                : isFinished
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/25'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                Pause Simulation
              </>
            ) : isFinished ? (
              <>
                <RotateCcw className="w-4 h-4" />
                Replay From Start
              </>
            ) : hasStarted ? (
              <>
                <Play className="w-4 h-4 fill-current" />
                Resume Execution
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                Execute Simulation
              </>
            )}
          </button>

          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              disabled={!canStepBack || isPlaying}
              onClick={onStepBack}
              title="Previous tick"
              className="py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <SkipBack className="w-3.5 h-3.5" />
              Back
            </button>
            <button
              type="button"
              disabled={!canStepForward || isPlaying}
              onClick={onStepForward}
              title="Next tick"
              className="py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Step
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!canStepForward}
              onClick={onJumpToEnd}
              title="Jump to final result"
              className="py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <FastForward className="w-3.5 h-3.5" />
              End
            </button>
            <button
              type="button"
              onClick={onResetPlayback}
              title="Reset simulation back to t=0"
              className="py-2 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Try Different Inputs (Presets) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shuffle className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Try Different Inputs</h2>
          </div>
          <span className="text-[11px] font-medium text-slate-500">1-click presets</span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {PRESET_SCENARIOS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/20'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{preset.title}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {preset.processes.length} tasks
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Process Form */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Add Custom Process</h2>
            <p className="text-[11px] text-slate-500">
              Higher Priority # runs first • Wait increases priority
            </p>
          </div>
          {isLocked && (
            <button
              type="button"
              onClick={onResetPlayback}
              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 underline cursor-pointer"
            >
              Reset to edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Process Name
            </label>
            <input
              type="text"
              value={name}
              disabled={isLocked}
              onChange={(e) => setName(e.target.value)}
              placeholder={`e.g. ${suggestedName} (Data Sync)`}
              maxLength={22}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:bg-slate-50 disabled:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Priority
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={priority}
                disabled={isLocked}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:bg-slate-50 disabled:text-slate-400"
              />
              <span className="text-[10px] text-slate-400 block mt-0.5">1–99 (high↑)</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Wait Time
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={waitTime}
                disabled={isLocked}
                onChange={(e) => setWaitTime(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:bg-slate-50 disabled:text-slate-400"
              />
              <span className="text-[10px] text-slate-400 block mt-0.5">initial ticks</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Burst Time
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={burstTime}
                disabled={isLocked}
                onChange={(e) => setBurstTime(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 disabled:bg-slate-50 disabled:text-slate-400"
              />
              <span className="text-[10px] text-slate-400 block mt-0.5">CPU ticks</span>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLocked || processes.length >= 10}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Process {processes.length >= 10 ? '(Max 10)' : ''}
          </button>
        </form>

        {/* Aging Rule Settings */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Settings2 className="w-3.5 h-3.5 text-slate-500" />
            Aging Rule Settings
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Age Every (ticks)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                disabled={isLocked}
                value={config.agingInterval}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    agingInterval: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono text-slate-900 disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Priority Boost (+Δ)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                disabled={isLocked}
                value={config.priorityBoost}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    priorityBoost: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                  })
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono text-slate-900 disabled:bg-slate-50"
              />
            </div>
          </div>

          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Preemptive Mode
              </span>
              <span className="text-[10px] text-slate-500">
                Aged process can take over CPU mid-run
              </span>
            </div>
            <input
              type="checkbox"
              disabled={isLocked}
              checked={config.preemptive}
              onChange={(e) =>
                onUpdateConfig({ ...config, preemptive: e.target.checked })
              }
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </label>
        </div>

        {/* Input Process List */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Process Queue ({processes.length})
            </span>
            {processes.length > 0 && !isLocked && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Clear all
              </button>
            )}
          </div>

          {processes.length === 0 ? (
            <div className="text-center py-4 px-3 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
              No processes added yet. Add one above or pick a preset!
            </div>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar pr-1">
              {processes.map((proc) => (
                <div
                  key={proc.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: proc.color }}
                    />
                    <span className="font-semibold text-slate-900 truncate">
                      {proc.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 font-mono text-[11px] text-slate-600">
                    <span title="Initial Priority" className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      P:{proc.priority}
                    </span>
                    <span title="Initial Wait Time" className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      W:{proc.waitTime}
                    </span>
                    <span title="Burst Time" className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                      B:{proc.burstTime}
                    </span>
                    {!isLocked && (
                      <button
                        type="button"
                        onClick={() => onRemoveProcess(proc.id)}
                        title="Remove process"
                        className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer ml-0.5"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
