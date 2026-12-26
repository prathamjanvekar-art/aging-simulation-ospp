import { describe, expect, it } from 'vitest';
import {
  PRESET_SCENARIOS,
  PROCESS_COLORS,
  runAgingSimulation,
  type ProcessInput,
} from './agingSimulation';

describe('runAgingSimulation', () => {
  it('increases priority of waiting processes and prevents starvation via preemption', () => {
    const inputs: ProcessInput[] = [
      { id: '1', name: 'P1', priority: 5, waitTime: 0, burstTime: 7, color: PROCESS_COLORS[0] },
      { id: '2', name: 'P2', priority: 3, waitTime: 1, burstTime: 2, color: PROCESS_COLORS[1] },
    ];

    const result = runAgingSimulation(inputs, {
      agingInterval: 2,
      priorityBoost: 1,
      preemptive: true,
    });

    const lastStep = result.steps[result.steps.length - 1];
    const p2Final = lastStep.processes.find((p) => p.id === '2')!;
    const p1Final = lastStep.processes.find((p) => p.id === '1')!;

    expect(p2Final.currentPriority).toBeGreaterThan(p2Final.initialPriority);
    expect(p2Final.ageBoosts).toBeGreaterThanOrEqual(3);
    // P2 started at priority 3 with waitTime 1; after waiting 5 ticks it reached priority 6 and preempted P1
    expect(p2Final.completionTime!).toBeLessThan(p1Final.completionTime!);
    expect(result.summary.preemptionCount).toBeGreaterThanOrEqual(1);
    expect(result.summary.starvationPreventedNames).toContain('P2');
  });

  it('completes all processes and preserves total burst time in Gantt segments', () => {
    const preset = PRESET_SCENARIOS[0];
    const inputs: ProcessInput[] = preset.processes.map((p, i) => ({
      ...p,
      id: `p-${i}`,
      color: PROCESS_COLORS[i],
    }));

    const result = runAgingSimulation(inputs, preset.config);
    const totalBurst = inputs.reduce((s, p) => s + p.burstTime, 0);
    const lastStep = result.steps[result.steps.length - 1];

    expect(lastStep.tick).toBe(totalBurst);
    expect(lastStep.completedIds).toHaveLength(inputs.length);
    const ganttDuration = lastStep.ganttSegments.reduce(
      (s, seg) => s + (seg.end - seg.start),
      0
    );
    expect(ganttDuration).toBe(totalBurst);
  });

  it('respects non-preemptive mode by not interrupting running process mid-burst', () => {
    const preset = PRESET_SCENARIOS[2];
    const inputs: ProcessInput[] = preset.processes.map((p, i) => ({
      ...p,
      id: `np-${i}`,
      color: PROCESS_COLORS[i],
    }));

    const result = runAgingSimulation(inputs, preset.config);
    expect(result.summary.preemptionCount).toBe(0);
    expect(result.summary.totalAgingBoosts).toBeGreaterThan(0);
  });
});
