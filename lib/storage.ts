export type TargetType = "total" | "days" | "streak";

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: "rust" | "moss" | "ochre" | "ink";
  targetType: TargetType;
  targetValue: number; // total count, days completed, or streak length
  unit?: string; // e.g., "km", "pages", "min"
  createdAt: string;
}

export interface DayEntry {
  // value: count for the day (0 = not done)
  value: number;
  note?: string;
}

export interface AppState {
  habits: Habit[];
  // entries[habitId][YYYY-MM-DD] = DayEntry
  entries: Record<string, Record<string, DayEntry>>;
  monthGoal?: string; // optional overall intention for May
}

const STORAGE_KEY = "may-tracker-v1";

export const MAY_DAYS = 31;
export const MAY_YEAR = 2026;
export const MAY_MONTH = 4; // 0-indexed (4 = May)

export function dateKey(day: number): string {
  const d = String(day).padStart(2, "0");
  return `${MAY_YEAR}-05-${d}`;
}

export function todayInMay(): number | null {
  const now = new Date();
  if (now.getFullYear() !== MAY_YEAR || now.getMonth() !== MAY_MONTH) return null;
  return now.getDate();
}

export function loadState(): AppState {
  if (typeof window === "undefined") return { habits: [], entries: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { habits: [], entries: {} };
    return JSON.parse(raw);
  } catch {
    return { habits: [], entries: {} };
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Progress calc
export interface Progress {
  current: number;
  target: number;
  percent: number;
  label: string;
}

export function computeProgress(habit: Habit, entries: Record<string, DayEntry> = {}): Progress {
  const values = Object.values(entries);
  const today = todayInMay();

  if (habit.targetType === "total") {
    const sum = values.reduce((s, e) => s + (e.value || 0), 0);
    return {
      current: sum,
      target: habit.targetValue,
      percent: Math.min(100, (sum / habit.targetValue) * 100),
      label: `${sum}${habit.unit ? ` ${habit.unit}` : ""} / ${habit.targetValue}${habit.unit ? ` ${habit.unit}` : ""}`,
    };
  }

  if (habit.targetType === "days") {
    const daysDone = values.filter((e) => (e.value || 0) > 0).length;
    return {
      current: daysDone,
      target: habit.targetValue,
      percent: Math.min(100, (daysDone / habit.targetValue) * 100),
      label: `${daysDone} / ${habit.targetValue} days`,
    };
  }

  // streak: longest current consecutive run up to today (or end of month)
  const lastDay = today ?? MAY_DAYS;
  let bestCurrent = 0;
  let run = 0;
  for (let d = 1; d <= lastDay; d++) {
    const e = entries[dateKey(d)];
    if (e && e.value > 0) {
      run++;
      bestCurrent = Math.max(bestCurrent, run);
    } else {
      run = 0;
    }
  }
  return {
    current: bestCurrent,
    target: habit.targetValue,
    percent: Math.min(100, (bestCurrent / habit.targetValue) * 100),
    label: `${bestCurrent} / ${habit.targetValue} day streak`,
  };
}

export const COLOR_MAP = {
  rust: { bg: "#c2410c", soft: "rgba(194, 65, 12, 0.12)", text: "#9a3412" },
  moss: { bg: "#4d6a3a", soft: "rgba(77, 106, 58, 0.12)", text: "#3d5530" },
  ochre: { bg: "#b8860b", soft: "rgba(184, 134, 11, 0.14)", text: "#92670b" },
  ink: { bg: "#1a1815", soft: "rgba(26, 24, 21, 0.08)", text: "#1a1815" },
} as const;
