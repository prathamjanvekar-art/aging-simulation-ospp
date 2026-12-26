export interface ProcessInput {
  id: string;
  name: string;
  priority: number; // Initial priority (Higher number = Higher priority, >= 1)
  waitTime: number; // Initial wait time already accumulated (>= 0)
  burstTime: number; // Total CPU burst units needed (>= 1)
  color: string;
}

export interface SimulationConfig {
  agingInterval: number; // Wait ticks required per priority boost (>= 1)
  priorityBoost: number; // Priority added per aging trigger (>= 1)
  preemptive: boolean; // Whether an aged waiting process can preempt CPU
}

export type ProcessState = 'ready' | 'running' | 'completed';

export interface ProcessSnapshot {
  id: string;
  name: string;
  initialPriority: number;
  currentPriority: number;
  initialWaitTime: number;
  waitTime: number; // initialWaitTime + queueWaitTime
  queueWaitTime: number; // Ticks spent waiting during simulation
  burstTime: number;
  remainingTime: number;
  ageProgress: number; // 0 .. agingInterval - 1
  ageBoosts: number;
  state: ProcessState;
  justAged: boolean;
  justPreempted: boolean;
  completionTime: number | null;
  turnaroundTime: number | null;
  color: string;
  order: number;
}

export interface GanttSegment {
  processId: string;
  name: string;
  start: number;
  end: number;
  priority: number;
  color: string;
}

export type SimEventType = 'init' | 'aged' | 'dispatched' | 'preempted' | 'completed';

export interface SimEvent {
  id: string;
  tick: number;
  type: SimEventType;
  message: string;
  processId?: string;
}

export interface SimulationStep {
  tick: number;
  processes: ProcessSnapshot[];
  readyQueueIds: string[]; // Ordered highest-priority first
  runningId: string | null;
  completedIds: string[];
  ganttSegments: GanttSegment[];
  events: SimEvent[];
  cumulativeEvents: SimEvent[];
}

export interface BaselineProcessResult {
  id: string;
  name: string;
  initialPriority: number;
  completionTime: number;
  waitingTime: number;
  turnaroundTime: number;
}

export interface SimulationSummary {
  totalTicks: number;
  totalAgingBoosts: number;
  preemptionCount: number;
  avgWaitingTime: number;
  avgTurnaroundTime: number;
  cpuUtilization: number;
  throughput: number;
  starvationPreventedNames: string[];
  baselineWithoutAging: BaselineProcessResult[];
}

export interface SimulationResult {
  steps: SimulationStep[];
  summary: SimulationSummary;
}

export const PROCESS_COLORS = [
  '#4F46E5', // Indigo
  '#0EA5E9', // Sky
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#8B5CF6', // Violet
  '#14B8A6', // Teal
  '#F97316', // Orange
];

export interface PresetScenario {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  config: SimulationConfig;
  processes: Omit<ProcessInput, 'id' | 'color'>[];
}

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'starvation-rescue',
    title: 'Starvation Rescue Demo',
    subtitle: 'Preemptive priority overtaking',
    description:
      'A long high-priority job holds the CPU while lower-priority jobs age and overtake it to prevent starvation.',
    config: { agingInterval: 2, priorityBoost: 1, preemptive: true },
    processes: [
      { name: 'P1 (Encoder)', priority: 5, waitTime: 0, burstTime: 7 },
      { name: 'P2 (Cloud Sync)', priority: 3, waitTime: 1, burstTime: 3 },
      { name: 'P3 (Backup)', priority: 2, waitTime: 0, burstTime: 2 },
      { name: 'P4 (Print Job)', priority: 1, waitTime: 1, burstTime: 2 },
    ],
  },
  {
    id: 'heavy-queue',
    title: 'Heavy Load Queue',
    subtitle: 'Multiple low-priority tasks',
    description:
      'Several high-priority tasks compete with low-priority tasks. Watch aging lift background tasks up the queue.',
    config: { agingInterval: 2, priorityBoost: 2, preemptive: true },
    processes: [
      { name: 'P1 (Kernel)', priority: 9, waitTime: 0, burstTime: 3 },
      { name: 'P2 (Renderer)', priority: 7, waitTime: 0, burstTime: 4 },
      { name: 'P3 (Audio)', priority: 6, waitTime: 1, burstTime: 3 },
      { name: 'P4 (Indexer)', priority: 2, waitTime: 1, burstTime: 3 },
      { name: 'P5 (Cleanup)', priority: 1, waitTime: 0, burstTime: 2 },
    ],
  },
  {
    id: 'non-preemptive',
    title: 'Non-Preemptive Aging',
    subtitle: 'Queue reordering between bursts',
    description:
      'Running processes finish their burst uninterrupted, while waiting processes dynamically climb the Ready Queue.',
    config: { agingInterval: 2, priorityBoost: 1, preemptive: false },
    processes: [
      { name: 'P1 (Compile)', priority: 6, waitTime: 0, burstTime: 4 },
      { name: 'P2 (Linter)', priority: 4, waitTime: 0, burstTime: 3 },
      { name: 'P3 (Telemetry)', priority: 2, waitTime: 1, burstTime: 2 },
      { name: 'P4 (Archiver)', priority: 1, waitTime: 1, burstTime: 2 },
    ],
  },
];

function sortReadyQueue(processes: ProcessSnapshot[]): ProcessSnapshot[] {
  return [...processes].sort((a, b) => {
    if (b.currentPriority !== a.currentPriority) {
      return b.currentPriority - a.currentPriority;
    }
    if (b.waitTime !== a.waitTime) {
      return b.waitTime - a.waitTime;
    }
    return a.order - b.order;
  });
}

function cloneSnapshots(list: ProcessSnapshot[]): ProcessSnapshot[] {
  return list.map((p) => ({ ...p }));
}

function mergeGanttSegment(
  segments: GanttSegment[],
  processId: string,
  name: string,
  tickStart: number,
  priority: number,
  color: string
): GanttSegment[] {
  const next = segments.map((s) => ({ ...s }));
  const last = next[next.length - 1];
  if (last && last.processId === processId && last.end === tickStart) {
    last.end = tickStart + 1;
    last.priority = priority;
    return next;
  }
  next.push({
    processId,
    name,
    start: tickStart,
    end: tickStart + 1,
    priority,
    color,
  });
  return next;
}

function computeBaselineWithoutAging(inputs: ProcessInput[]): BaselineProcessResult[] {
  const sorted = [...inputs]
    .map((p, idx) => ({ ...p, order: idx }))
    .sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      if (b.waitTime !== a.waitTime) return b.waitTime - a.waitTime;
      return a.order - b.order;
    });

  let clock = 0;
  return sorted.map((p) => {
    const waitingTime = p.waitTime + clock;
    clock += p.burstTime;
    return {
      id: p.id,
      name: p.name,
      initialPriority: p.priority,
      completionTime: clock,
      waitingTime,
      turnaroundTime: clock,
    };
  });
}

export function runAgingSimulation(
  inputs: ProcessInput[],
  rawConfig: SimulationConfig
): SimulationResult {
  const config: SimulationConfig = {
    agingInterval: Math.max(1, Math.floor(rawConfig.agingInterval)),
    priorityBoost: Math.max(1, Math.floor(rawConfig.priorityBoost)),
    preemptive: rawConfig.preemptive,
  };

  if (inputs.length === 0) {
    return {
      steps: [],
      summary: {
        totalTicks: 0,
        totalAgingBoosts: 0,
        preemptionCount: 0,
        avgWaitingTime: 0,
        avgTurnaroundTime: 0,
        cpuUtilization: 0,
        throughput: 0,
        starvationPreventedNames: [],
        baselineWithoutAging: [],
      },
    };
  }

  let stateList: ProcessSnapshot[] = inputs.map((p, idx) => {
    const safePriority = Math.max(1, Math.floor(p.priority));
    const safeWait = Math.max(0, Math.floor(p.waitTime));
    const safeBurst = Math.max(1, Math.floor(p.burstTime));
    return {
      id: p.id,
      name: p.name.trim() || `P${idx + 1}`,
      initialPriority: safePriority,
      currentPriority: safePriority,
      initialWaitTime: safeWait,
      waitTime: safeWait,
      queueWaitTime: 0,
      burstTime: safeBurst,
      remainingTime: safeBurst,
      ageProgress: safeWait % config.agingInterval,
      ageBoosts: 0,
      state: 'ready',
      justAged: false,
      justPreempted: false,
      completionTime: null,
      turnaroundTime: null,
      color: p.color || PROCESS_COLORS[idx % PROCESS_COLORS.length],
      order: idx,
    };
  });

  const steps: SimulationStep[] = [];
  const cumulativeEvents: SimEvent[] = [];
  let ganttSegments: GanttSegment[] = [];
  let eventSeq = 0;
  let preemptionCount = 0;

  const pushEvent = (
    tickEvents: SimEvent[],
    tick: number,
    type: SimEventType,
    message: string,
    processId?: string
  ) => {
    const ev: SimEvent = {
      id: `ev-${++eventSeq}`,
      tick,
      type,
      message,
      processId,
    };
    tickEvents.push(ev);
    cumulativeEvents.push(ev);
  };

  // Initial dispatch at t = 0
  const initialOrdered = sortReadyQueue(stateList);
  const firstRunner = initialOrdered[0];
  firstRunner.state = 'running';

  const initEvents: SimEvent[] = [];
  pushEvent(
    initEvents,
    0,
    'init',
    `Queue ready with ${stateList.length} processes. ${firstRunner.name} (Priority ${firstRunner.currentPriority}) enters CPU.`,
    firstRunner.id
  );

  const captureStep = (tick: number, tickEvents: SimEvent[]) => {
    const readyOrdered = sortReadyQueue(stateList.filter((p) => p.state === 'ready'));
    const running = stateList.find((p) => p.state === 'running') || null;
    const completed = stateList
      .filter((p) => p.state === 'completed')
      .sort((a, b) => (a.completionTime ?? 0) - (b.completionTime ?? 0));

    steps.push({
      tick,
      processes: cloneSnapshots(stateList),
      readyQueueIds: readyOrdered.map((p) => p.id),
      runningId: running ? running.id : null,
      completedIds: completed.map((p) => p.id),
      ganttSegments: ganttSegments.map((s) => ({ ...s })),
      events: tickEvents,
      cumulativeEvents: [...cumulativeEvents],
    });
  };

  captureStep(0, initEvents);

  const totalBurst = stateList.reduce((acc, p) => acc + p.burstTime, 0);
  const maxSafetyTicks = totalBurst + 100;

  for (let tick = 1; tick <= maxSafetyTicks; tick++) {
    // Clear single-tick transient animation flags
    for (const p of stateList) {
      p.justAged = false;
      p.justPreempted = false;
    }

    const running = stateList.find((p) => p.state === 'running');
    if (!running) break;

    const tickEvents: SimEvent[] = [];

    // 1. Execute 1 CPU tick on running process
    ganttSegments = mergeGanttSegment(
      ganttSegments,
      running.id,
      running.name,
      tick - 1,
      running.currentPriority,
      running.color
    );
    running.remainingTime -= 1;

    // 2. Age all waiting processes in the Ready Queue
    const waitingList = stateList.filter((p) => p.state === 'ready');
    for (const w of waitingList) {
      w.waitTime += 1;
      w.queueWaitTime += 1;
      w.ageProgress += 1;
      if (w.ageProgress >= config.agingInterval) {
        w.ageProgress = 0;
        const oldPrio = w.currentPriority;
        w.currentPriority += config.priorityBoost;
        w.ageBoosts += 1;
        w.justAged = true;
        pushEvent(
          tickEvents,
          tick,
          'aged',
          `${w.name} waited in queue → Priority boosted ${oldPrio} → ${w.currentPriority} (+${config.priorityBoost})`,
          w.id
        );
      }
    }

    // 3. Check completion or preemption
    if (running.remainingTime === 0) {
      running.state = 'completed';
      running.completionTime = tick;
      running.turnaroundTime = tick;
      pushEvent(
        tickEvents,
        tick,
        'completed',
        `${running.name} finished execution (CT=${tick}, Wait=${running.waitTime}).`,
        running.id
      );

      // Dispatch next highest-priority process if any
      const nextReady = sortReadyQueue(stateList.filter((p) => p.state === 'ready'));
      if (nextReady.length > 0) {
        const nextProc = nextReady[0];
        nextProc.state = 'running';
        pushEvent(
          tickEvents,
          tick,
          'dispatched',
          `${nextProc.name} (Priority ${nextProc.currentPriority}) dispatched to CPU.`,
          nextProc.id
        );
      }
    } else if (config.preemptive) {
      const nextReady = sortReadyQueue(stateList.filter((p) => p.state === 'ready'));
      if (nextReady.length > 0 && nextReady[0].currentPriority > running.currentPriority) {
        const challenger = nextReady[0];
        running.state = 'ready';
        running.justPreempted = true;
        running.ageProgress = 0;
        challenger.state = 'running';
        preemptionCount += 1;
        pushEvent(
          tickEvents,
          tick,
          'preempted',
          `Starvation prevented! ${challenger.name} (Priority ${challenger.currentPriority}) preempted ${running.name} (Priority ${running.currentPriority}).`,
          challenger.id
        );
      }
    }

    captureStep(tick, tickEvents);

    if (stateList.every((p) => p.state === 'completed')) {
      break;
    }
  }

  const finalStep = steps[steps.length - 1];
  const finalProcesses = finalStep.processes;
  const totalTicks = finalStep.tick;
  const count = finalProcesses.length;

  const totalAgingBoosts = finalProcesses.reduce((acc, p) => acc + p.ageBoosts, 0);
  const avgWaitingTime =
    finalProcesses.reduce((acc, p) => acc + p.waitTime, 0) / count;
  const avgTurnaroundTime =
    finalProcesses.reduce((acc, p) => acc + (p.turnaroundTime ?? 0), 0) / count;
  const starvationPreventedNames = finalProcesses
    .filter((p) => p.ageBoosts > 0)
    .map((p) => p.name);

  return {
    steps,
    summary: {
      totalTicks,
      totalAgingBoosts,
      preemptionCount,
      avgWaitingTime: Number(avgWaitingTime.toFixed(2)),
      avgTurnaroundTime: Number(avgTurnaroundTime.toFixed(2)),
      cpuUtilization: totalTicks > 0 ? 100 : 0,
      throughput: totalTicks > 0 ? Number((count / totalTicks).toFixed(3)) : 0,
      starvationPreventedNames,
      baselineWithoutAging: computeBaselineWithoutAging(inputs),
    },
  };
}
