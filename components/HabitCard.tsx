"use client";

import { useState } from "react";
import { Habit, DayEntry, MAY_DAYS, dateKey, todayInMay, computeProgress, COLOR_MAP } from "@/lib/storage";

interface Props {
  habit: Habit;
  entries: Record<string, DayEntry>;
  onIncrement: (day: number, delta: number) => void;
  onSetValue: (day: number, value: number) => void;
  onSetNote: (day: number, note: string) => void;
  onDelete: () => void;
  onEdit: () => void;
}

export default function HabitCard({ habit, entries, onIncrement, onSetValue, onSetNote, onDelete, onEdit }: Props) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const today = todayInMay();
  const progress = computeProgress(habit, entries);
  const colors = COLOR_MAP[habit.color];

  // first day of May 2026 — May 1, 2026 is a Friday (day 5, 0=Sunday)
  const firstWeekday = new Date(2026, 4, 1).getDay();

  const days = Array.from({ length: MAY_DAYS }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstWeekday }, (_, i) => i);
  const weekdays = ["S", "M", "T", "W", "T", "F", "S"];

  const selectedKey = selectedDay !== null ? dateKey(selectedDay) : null;
  const selectedEntry = selectedKey ? entries[selectedKey] : undefined;

  return (
    <article className="fade-up bg-white/40 backdrop-blur-sm border border-[var(--line)] rounded-sm p-5 sm:p-6 relative">
      {/* Header */}
      <header className="flex items-start justify-between mb-5">
        <div className="flex items-start gap-3 min-w-0">
          <span className="text-3xl leading-none mt-1" aria-hidden>{habit.emoji}</span>
          <div className="min-w-0">
            <h3 className="serif text-2xl font-medium tracking-tight truncate" style={{ color: colors.text }}>
              {habit.name}
            </h3>
            <p className="mono text-[11px] uppercase tracking-[0.15em] text-ink/50 mt-1">
              {progress.label}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick + button */}
          {today !== null && (
            <button
              onClick={() => onIncrement(today, 1)}
              className="group relative w-12 h-12 rounded-full flex items-center justify-center text-white text-2xl font-light transition-transform hover:scale-105 active:scale-95"
              style={{ backgroundColor: colors.bg }}
              aria-label={`Log ${habit.name} for today`}
              title="Log for today"
            >
              +
            </button>
          )}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="w-8 h-8 rounded-full hover:bg-ink/5 flex items-center justify-center text-ink/40"
              aria-label="More options"
            >
              ⋯
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-9 bg-paper border border-[var(--line)] rounded-sm shadow-lg z-10 min-w-[120px]">
                <button onClick={() => { setMenuOpen(false); onEdit(); }} className="block w-full text-left px-3 py-2 text-sm hover:bg-ink/5">
                  Edit
                </button>
                <button onClick={() => { setMenuOpen(false); if (confirm(`Delete "${habit.name}"?`)) onDelete(); }} className="block w-full text-left px-3 py-2 text-sm hover:bg-ink/5 text-rust">
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="h-1.5 bg-ink/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress.percent}%`, backgroundColor: colors.bg }}
          />
        </div>
        <div className="flex justify-between mt-2 mono text-[10px] uppercase tracking-wider text-ink/40">
          <span>{Math.round(progress.percent)}%</span>
          <span>
            {habit.targetType === "total" && "total"}
            {habit.targetType === "days" && "days"}
            {habit.targetType === "streak" && "best streak"}
          </span>
        </div>
      </div>

      {/* Calendar grid */}
      <div>
        <div className="grid grid-cols-7 gap-[3px] mb-2">
          {weekdays.map((d, i) => (
            <div key={i} className="mono text-[9px] text-ink/30 text-center uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-[3px]">
          {blanks.map((i) => <div key={`b${i}`} />)}
          {days.map((d) => {
            const key = dateKey(d);
            const entry = entries[key];
            const value = entry?.value || 0;
            const hasNote = !!entry?.note;
            const isToday = d === today;
            const isFuture = today !== null && d > today;
            const isDone = value > 0;

            return (
              <button
                key={d}
                onClick={() => setSelectedDay(d)}
                disabled={isFuture}
                className={`
                  aspect-square rounded-sm flex items-center justify-center text-[10.5px] font-medium relative
                  transition-all hover:scale-110
                  ${isFuture ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}
                `}
                style={{
                  backgroundColor: isDone ? colors.bg : "transparent",
                  border: isDone ? "none" : `1px solid var(--line)`,
                  color: isDone ? "white" : "rgba(26,24,21,0.5)",
                  boxShadow: isToday ? `inset 0 0 0 1.5px ${colors.bg}` : "none",
                }}
                aria-label={`May ${d}${value > 0 ? `: ${value}` : ""}`}
              >
                {d}
                {hasNote && (
                  <span
                    className="absolute bottom-[2px] right-[2px] w-[3px] h-[3px] rounded-full"
                    style={{ backgroundColor: isDone ? "rgba(255,255,255,0.85)" : colors.bg }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day detail modal */}
      {selectedDay !== null && (
        <DayDetail
          day={selectedDay}
          habit={habit}
          entry={selectedEntry}
          colors={colors}
          onClose={() => setSelectedDay(null)}
          onSetValue={(v) => onSetValue(selectedDay, v)}
          onSetNote={(n) => onSetNote(selectedDay, n)}
        />
      )}
    </article>
  );
}

function DayDetail({
  day,
  habit,
  entry,
  colors,
  onClose,
  onSetValue,
  onSetNote,
}: {
  day: number;
  habit: Habit;
  entry?: DayEntry;
  colors: typeof COLOR_MAP[keyof typeof COLOR_MAP];
  onClose: () => void;
  onSetValue: (v: number) => void;
  onSetNote: (n: string) => void;
}) {
  const [value, setValue] = useState(entry?.value || 0);
  const [note, setNote] = useState(entry?.note || "");

  const save = () => {
    onSetValue(value);
    onSetNote(note);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-ink/30 backdrop-blur-sm z-50 flex items-center justify-center p-4 fade-up"
      onClick={onClose}
    >
      <div
        className="bg-paper border border-[var(--line)] rounded-sm p-6 max-w-md w-full shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-baseline gap-3 mb-1">
          <span className="serif text-4xl font-medium" style={{ color: colors.text }}>{day}</span>
          <span className="mono text-xs uppercase tracking-[0.2em] text-ink/50">May 2026</span>
        </div>
        <p className="serif italic text-ink/70 mb-6">{habit.emoji} {habit.name}</p>

        <label className="block mb-4">
          <span className="mono text-[10px] uppercase tracking-wider text-ink/50 block mb-2">
            {habit.targetType === "days" || habit.targetType === "streak" ? "Done?" : `Count${habit.unit ? ` (${habit.unit})` : ""}`}
          </span>
          {habit.targetType === "days" || habit.targetType === "streak" ? (
            <div className="flex gap-2">
              <button
                onClick={() => setValue(0)}
                className={`flex-1 py-3 rounded-sm border transition-colors ${value === 0 ? "border-ink bg-ink/5" : "border-[var(--line)]"}`}
              >
                Skip
              </button>
              <button
                onClick={() => setValue(1)}
                className={`flex-1 py-3 rounded-sm border transition-colors ${value > 0 ? "text-white" : "border-[var(--line)]"}`}
                style={value > 0 ? { backgroundColor: colors.bg, borderColor: colors.bg } : {}}
              >
                Done ✓
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setValue(Math.max(0, value - 1))}
                className="w-10 h-10 rounded-sm border border-[var(--line)] hover:bg-ink/5"
              >
                −
              </button>
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(Math.max(0, Number(e.target.value)))}
                className="flex-1 text-center serif text-2xl py-2 bg-transparent border border-[var(--line)] rounded-sm"
                min={0}
              />
              <button
                onClick={() => setValue(value + 1)}
                className="w-10 h-10 rounded-sm text-white"
                style={{ backgroundColor: colors.bg }}
              >
                +
              </button>
            </div>
          )}
        </label>

        <label className="block mb-6">
          <span className="mono text-[10px] uppercase tracking-wider text-ink/50 block mb-2">Note</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="A reflection, observation, anything…"
            rows={3}
            className="w-full bg-transparent border border-[var(--line)] rounded-sm p-3 text-sm resize-none focus:border-ink/40"
          />
        </label>

        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm hover:bg-ink/5 rounded-sm"
          >
            Cancel
          </button>
          <button
            onClick={save}
            className="px-5 py-2 text-sm text-white rounded-sm"
            style={{ backgroundColor: colors.bg }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
