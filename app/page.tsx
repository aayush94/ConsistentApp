"use client";

import { useEffect, useState } from "react";
import { AppState, Habit, DayEntry, loadState, saveState, dateKey, todayInMay, MAY_DAYS } from "@/lib/storage";
import { quoteForDay } from "@/lib/quotes";
import HabitCard from "@/components/HabitCard";
import HabitForm from "@/components/HabitForm";

const DEFAULT_HABITS: Habit[] = [
  { id: "seed-vocal",      name: "Vocal exercises",         emoji: "🎤", color: "rust",  targetType: "days",   targetValue: 18, createdAt: "" },
  { id: "seed-pitch",      name: "Presentation pitching",   emoji: "🎯", color: "moss",  targetType: "days",   targetValue: 15, createdAt: "" },
  { id: "seed-home",       name: "Eat twice at home",       emoji: "🥗", color: "ochre", targetType: "days",   targetValue: 15, createdAt: "" },
  { id: "seed-meditation", name: "Open meditation program", emoji: "🧘", color: "ink",   targetType: "streak", targetValue: 21, createdAt: "" },
  { id: "seed-run",        name: "Outdoor running",         emoji: "🏃", color: "rust",  targetType: "total",  targetValue: 10, unit: "sessions", createdAt: "" },
];

export default function Home() {
  const [state, setState] = useState<AppState>({ habits: [], entries: {} });
  const [hydrated, setHydrated] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [showIntention, setShowIntention] = useState(false);
  const [intentionDraft, setIntentionDraft] = useState("");

  useEffect(() => {
    const loaded = loadState();
    if (loaded.habits.length === 0 && Object.keys(loaded.entries).length === 0) {
      const now = new Date().toISOString();
      loaded.habits = DEFAULT_HABITS.map((h) => ({ ...h, createdAt: now }));
    }
    setState(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const today = todayInMay();
  const dayOfMonth = today ?? new Date().getDate();
  const monthProgress = today !== null ? (today / MAY_DAYS) * 100 : 0;
  const quote = quoteForDay(dayOfMonth);

  const upsertHabit = (h: Omit<Habit, "id" | "createdAt"> & { id?: string }) => {
    setState((s) => {
      if (h.id) {
        return {
          ...s,
          habits: s.habits.map((x) => (x.id === h.id ? { ...x, ...h, id: x.id, createdAt: x.createdAt } : x)),
        };
      }
      const newHabit: Habit = {
        ...h,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      return { ...s, habits: [...s.habits, newHabit] };
    });
    setShowForm(false);
    setEditingHabit(null);
  };

  const deleteHabit = (id: string) => {
    setState((s) => {
      const { [id]: _, ...rest } = s.entries;
      return { ...s, habits: s.habits.filter((h) => h.id !== id), entries: rest };
    });
  };

  const updateEntry = (habitId: string, day: number, updater: (e: DayEntry) => DayEntry) => {
    const key = dateKey(day);
    setState((s) => {
      const habitEntries = s.entries[habitId] || {};
      const current = habitEntries[key] || { value: 0 };
      const next = updater(current);
      return {
        ...s,
        entries: {
          ...s.entries,
          [habitId]: { ...habitEntries, [key]: next },
        },
      };
    });
  };

  const incrementDay = (habitId: string, day: number, delta: number) =>
    updateEntry(habitId, day, (e) => ({ ...e, value: Math.max(0, (e.value || 0) + delta) }));
  const setDayValue = (habitId: string, day: number, value: number) =>
    updateEntry(habitId, day, (e) => ({ ...e, value }));
  const setDayNote = (habitId: string, day: number, note: string) =>
    updateEntry(habitId, day, (e) => ({ ...e, note: note || undefined }));

  const saveIntention = () => {
    setState((s) => ({ ...s, monthGoal: intentionDraft.trim() || undefined }));
    setShowIntention(false);
  };

  if (!hydrated) {
    return <div className="min-h-screen flex items-center justify-center serif italic text-ink/40">Loading May…</div>;
  }

  return (
    <main className="relative min-h-screen px-4 sm:px-6 lg:px-8 py-8 sm:py-12 max-w-6xl mx-auto">
      <header className="mb-12 sm:mb-16 fade-up">
        <div className="flex items-baseline justify-between flex-wrap gap-4">
          <div>
            <p className="mono text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-2">A month of intention</p>
            <h1 className="serif text-7xl sm:text-9xl font-light tracking-tighter leading-none">
              May<span className="text-rust">.</span>
            </h1>
          </div>
          <div className="text-right">
            <p className="mono text-[10px] uppercase tracking-[0.2em] text-ink/40">
              {today !== null ? `Day ${today} of ${MAY_DAYS}` : `Day ${dayOfMonth}`}
            </p>
            <p className="serif italic text-ink/60 text-sm mt-1">2026</p>
          </div>
        </div>

        {/* Daily quote */}
        <figure className="mt-8 pl-5 border-l-2 border-rust/60 max-w-3xl">
          <blockquote className="serif italic text-xl sm:text-2xl text-ink/80 leading-snug">
            &ldquo;{quote.text}&rdquo;
          </blockquote>
          <figcaption className="mono text-[10px] uppercase tracking-[0.2em] text-ink/40 mt-2">
            — {quote.author}
          </figcaption>
        </figure>

        {/* Month progress meter */}
        <div className="mt-8 flex items-center gap-3">
          <div className="flex-1 h-px bg-ink/20 relative">
            <div className="absolute top-0 left-0 h-px bg-rust" style={{ width: `${monthProgress}%` }} />
            {today !== null && (
              <div className="absolute -top-1 w-2 h-2 rounded-full bg-rust" style={{ left: `${monthProgress}%`, transform: "translateX(-50%)" }} />
            )}
          </div>
          <span className="mono text-[10px] uppercase tracking-wider text-ink/40">
            {Math.round(monthProgress)}% of May
          </span>
        </div>

        <div className="mt-6">
          {state.monthGoal ? (
            <button
              onClick={() => { setIntentionDraft(state.monthGoal || ""); setShowIntention(true); }}
              className="serif italic text-base text-ink/60 hover:text-ink text-left max-w-2xl"
            >
              {state.monthGoal}
              <span className="mono text-[9px] uppercase tracking-wider text-ink/30 ml-2 not-italic">edit intention</span>
            </button>
          ) : (
            <button
              onClick={() => { setIntentionDraft(""); setShowIntention(true); }}
              className="mono text-[10px] uppercase tracking-[0.2em] text-ink/40 hover:text-ink"
            >
              + Set an intention for May
            </button>
          )}
        </div>
      </header>

      {state.habits.length === 0 ? (
        <div className="text-center py-20 fade-up">
          <p className="serif italic text-2xl text-ink/50 mb-2">An empty month, full of possibility.</p>
          <p className="mono text-[10px] uppercase tracking-[0.2em] text-ink/40 mb-8">Begin by naming what matters</p>
          <button onClick={() => setShowForm(true)} className="serif text-lg italic px-8 py-3 bg-ink text-paper rounded-sm hover:bg-rust transition-colors">
            Add your first habit →
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 mb-8">
            {state.habits.map((h, i) => (
              <div key={h.id} style={{ animationDelay: `${i * 80}ms` }}>
                <HabitCard
                  habit={h}
                  entries={state.entries[h.id] || {}}
                  onIncrement={(day, delta) => incrementDay(h.id, day, delta)}
                  onSetValue={(day, value) => setDayValue(h.id, day, value)}
                  onSetNote={(day, note) => setDayNote(h.id, day, note)}
                  onDelete={() => deleteHabit(h.id)}
                  onEdit={() => setEditingHabit(h)}
                />
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => setShowForm(true)}
              className="mono text-[11px] uppercase tracking-[0.2em] text-ink/50 hover:text-ink border border-[var(--line)] hover:border-ink px-6 py-3 rounded-sm transition-colors"
            >
              + Add another habit
            </button>
          </div>
        </>
      )}

      <footer className="mt-20 pt-8 border-t border-[var(--line)] flex justify-between items-center mono text-[9px] uppercase tracking-[0.2em] text-ink/30">
        <span>Local data · synced to this device</span>
        <span>Made for May 2026</span>
      </footer>

      {(showForm || editingHabit) && (
        <HabitForm
          initial={editingHabit || undefined}
          onSave={upsertHabit}
          onClose={() => { setShowForm(false); setEditingHabit(null); }}
        />
      )}

      {showIntention && (
        <div className="fixed inset-0 bg-ink/30 backdrop-blur-sm z-50 flex items-center justify-center p-4 fade-up" onClick={() => setShowIntention(false)}>
          <div className="bg-paper border border-[var(--line)] rounded-sm p-6 max-w-md w-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="serif text-3xl font-medium mb-1">Intention for May</h2>
            <p className="serif italic text-ink/60 mb-5">A north star for the month.</p>
            <textarea
              value={intentionDraft}
              onChange={(e) => setIntentionDraft(e.target.value)}
              rows={3}
              placeholder="To move with more presence. To finish what I start."
              className="w-full bg-transparent border border-[var(--line)] rounded-sm p-3 serif italic text-lg resize-none focus:border-ink/40"
              autoFocus
            />
            <div className="flex gap-2 justify-end mt-4">
              <button onClick={() => setShowIntention(false)} className="px-4 py-2 text-sm hover:bg-ink/5 rounded-sm">Cancel</button>
              <button onClick={saveIntention} className="px-5 py-2 text-sm text-paper bg-ink rounded-sm">Save</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
