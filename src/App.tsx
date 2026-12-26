import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { IntroBanner } from './components/IntroBanner';
import { ControlPanel } from './components/ControlPanel';
import { SimulationStage } from './components/SimulationStage';
import { GanttChart } from './components/GanttChart';
import { EventLog } from './components/EventLog';
import { FinalResults } from './components/FinalResults';
import {
  PRESET_SCENARIOS,
  PROCESS_COLORS,
  runAgingSimulation,
  type PresetScenario,
  type ProcessInput,
  type SimulationConfig,
} from './engine/agingSimulation';

function buildInputsFromPreset(preset: PresetScenario): ProcessInput[] {
  return preset.processes.map((p, idx) => ({
    ...p,
    id: `${preset.id}-${idx}-${Date.now()}`,
    color: PROCESS_COLORS[idx % PROCESS_COLORS.length],
  }));
}

export function App() {
  const initialPreset = PRESET_SCENARIOS[0];

  const [processes, setProcesses] = useState<ProcessInput[]>(() =>
    buildInputsFromPreset(initialPreset)
  );
  const [config, setConfig] = useState<SimulationConfig>(initialPreset.config);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialPreset.id
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(950);

  const simulation = useMemo(
    () => runAgingSimulation(processes, config),
    [processes, config]
  );

  const maxStepIndex = Math.max(0, simulation.steps.length - 1);
  const safeStepIndex = Math.min(stepIndex, maxStepIndex);
  const currentStep = simulation.steps[safeStepIndex] ?? null;
  const isFinished =
    simulation.steps.length > 0 && safeStepIndex === maxStepIndex;
  const hasStarted = safeStepIndex > 0;

  // Automatic playback timer
  useEffect(() => {
    if (!isPlaying) return;
    if (safeStepIndex >= maxStepIndex) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, maxStepIndex));
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStepIndex, maxStepIndex, speedMs]);

  const handleAddProcess = (proc: Omit<ProcessInput, 'id' | 'color'>) => {
    setIsPlaying(false);
    setStepIndex(0);
    setActivePresetId(null);
    setProcesses((prev) => [
      ...prev,
      {
        ...proc,
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        color: PROCESS_COLORS[prev.length % PROCESS_COLORS.length],
      },
    ]);
  };

  const handleRemoveProcess = (id: string) => {
    setIsPlaying(false);
    setStepIndex(0);
    setActivePresetId(null);
    setProcesses((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSelectPreset = (preset: PresetScenario) => {
    setIsPlaying(false);
    setStepIndex(0);
    setActivePresetId(preset.id);
    setConfig(preset.config);
    setProcesses(buildInputsFromPreset(preset));
  };

  const handleTryNextPreset = () => {
    const currentIdx = PRESET_SCENARIOS.findIndex((p) => p.id === activePresetId);
    const nextPreset =
      PRESET_SCENARIOS[(currentIdx + 1) % PRESET_SCENARIOS.length];
    handleSelectPreset(nextPreset);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateConfig = (next: SimulationConfig) => {
    setIsPlaying(false);
    setStepIndex(0);
    setConfig(next);
  };

  const handleTogglePlay = () => {
    if (processes.length === 0) return;
    if (isFinished) {
      setStepIndex(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(prev + 1, maxStepIndex));
  };

  const handleStepBack = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleResetPlayback = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleClearAll = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setActivePresetId(null);
    setProcesses([]);
  };

  const handleJumpToEnd = () => {
    setIsPlaying(false);
    setStepIndex(maxStepIndex);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Brief Introduction & Plain-English Guide */}
        <IntroBanner />

        {/* Main Interactive Simulation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Inputs & Controls */}
          <div className="lg:col-span-4">
            <ControlPanel
              processes={processes}
              config={config}
              activePresetId={activePresetId}
              isPlaying={isPlaying}
              hasStarted={hasStarted}
              isFinished={isFinished}
              canStepBack={safeStepIndex > 0}
              canStepForward={safeStepIndex < maxStepIndex}
              speedMs={speedMs}
              onAddProcess={handleAddProcess}
              onRemoveProcess={handleRemoveProcess}
              onSelectPreset={handleSelectPreset}
              onUpdateConfig={handleUpdateConfig}
              onTogglePlay={handleTogglePlay}
              onStepForward={handleStepForward}
              onStepBack={handleStepBack}
              onResetPlayback={handleResetPlayback}
              onClearAll={handleClearAll}
              onChangeSpeed={setSpeedMs}
              onJumpToEnd={handleJumpToEnd}
            />
          </div>

          {/* Right: Live Animated Visualization */}
          <div className="lg:col-span-8 space-y-4">
            <SimulationStage
              step={currentStep}
              totalTicks={simulation.summary.totalTicks}
              config={config}
              isPlaying={isPlaying}
            />

            <GanttChart
              segments={currentStep?.ganttSegments ?? []}
              totalExpectedTicks={simulation.summary.totalTicks}
              currentTick={currentStep?.tick ?? 0}
            />

            <EventLog
              events={currentStep?.cumulativeEvents ?? []}
              currentTick={currentStep?.tick ?? 0}
            />
          </div>
        </div>

        {/* Final Result & Starvation Comparison (Revealed when simulation completes) */}
        {isFinished && currentStep && (
          <FinalResults
            processes={currentStep.processes}
            summary={simulation.summary}
            onReset={handleResetPlayback}
            onTryNextPreset={handleTryNextPreset}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            OSPP Lab ESA • Topic: <strong>Aging Simulation (Starvation Prevention)</strong>
          </span>
          <span className="font-medium text-slate-600">
            Student: <strong>Pratham Janvekar</strong> • SRN:{' '}
            <span className="font-mono">02FE24BCS087</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
