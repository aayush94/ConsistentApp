"use client";

import { useState } from "react";
import { Habit, TargetType } from "@/lib/storage";

interface Props {
  initial?: Habit;
  onSave: (habit: Omit<Habit, "id" | "createdAt"> & { id?: string }) => void;
  onClose: () => void;
}

const EMOJIS = ["🏃", "📖", "🧘", "💧", "🥗", "✍️", "🎨", "🎸", "💪", "🧠", "🌱", "☀️", "🛌", "🚭", "🍎", "📚"];
const COLORS: Habit["color"][] = ["rust", "moss", "ochre", "ink"];
const COLOR_HEX = { rust: "#c2410c", moss: "#4d6a3a", ochre: "#b8860b", ink: "#1a1815" };

export default function HabitForm({ initial, onSave, onClose }: Props) {
  const [name, setName] = useState(initial?.name || "");
  const [emoji, setEmoji] = useState(initial?.emoji || "🌱");
  const [color, setColor] = useState<Habit["color"]>(initial?.color || "rust");
  const [targetType, setTargetType] = useState<TargetType>(initial?.targetType || "days");
  const [targetValue, setTargetValue] = useState(initial?.targetValue || 20);
  const [unit, setUnit] = useState(initial?.unit || "");

  const submit = () => {
    if (!name.trim()) return;
    onSave({
      id: initial?.id,
      name: name.trim(),
      emoji,
      color,
      targetType,
      targetValue,
      unit: targetType === "total" ? unit.trim() || undefined : undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-ink/30 backdrop-blur-sm z-50 flex items-center justify-center p-4 fade-up" onClick={onClose}>
      <div className="bg-paper border border-[var(--line)] rounded-sm p-6 max-w-md w-full shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="serif text-3xl font-medium mb-1">{initial ? "Edit habit" : "New habit"}</h2>
        <p className="serif italic text-ink/60 mb-6">Set the intention for May.</p>

        {/* Name */}
        <label className="block mb-4">
          <span className="mono text-[10px] uppercase tracking-wider text-ink/50 block mb-2">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Morning run, Read, Meditate…"
            className="w-full bg-transparent border border-[var(--line)] rounded-sm p-3 text-base focus:border-ink/40"
            autoFocus
          />
        </label>

        {/* Emoji + Color */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <span className="mono text-[10px] uppercase tracking-wider text-ink/50 block mb-2">Icon</span>
            <div className="flex flex-wrap gap-1 p-2 border border-[var(--line)] rounded-sm max-h-32 overflow-y-auto">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`w-8 h-8 rounded-sm text-lg hover:bg-ink/5 ${emoji === e ? "bg-ink/10 ring-1 ring-ink/40" : ""}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="mono text-[10px] uppercase tracking-wider text-ink/50 block mb-2">Color</span>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-10 h-10 rounded-full transition-transform ${color === c ? "ring-2 ring-offset-2 ring-offset-paper scale-110" : ""}`}
                  style={{ backgroundColor: COLOR_HEX[c], 
                    // @ts-expect-error css var
                    "--tw-ring-color": COLOR_HEX[c] }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Target type */}
        <div className="mb-4">
          <span className="mono text-[10px] uppercase tracking-wider text-ink/50 block mb-2">Goal type</span>
          <div className="grid grid-cols-3 gap-2">
            {([
              { v: "days", label: "Days done", hint: "X days in May" },
              { v: "total", label: "Total count", hint: "Sum across May" },
              { v: "streak", label: "Streak", hint: "Consecutive days" },
            ] as { v: TargetType; label: string; hint: string }[]).map((t) => (
              <button
                key={t.v}
                onClick={() => setTargetType(t.v)}
                className={`p-3 rounded-sm border text-left transition-colors ${targetType === t.v ? "border-ink bg-ink/5" : "border-[var(--line)] hover:bg-ink/5"}`}
              >
                <div className="text-sm font-medium">{t.label}</div>
                <div className="mono text-[9px] uppercase tracking-wider text-ink/50 mt-1">{t.hint}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Target value */}
        <div className="mb-6">
          <span className="mono text-[10px] uppercase tracking-wider text-ink/50 block mb-2">
            Target {targetType === "days" && "(days, max 31)"}{targetType === "streak" && "(consecutive days)"}{targetType === "total" && "(total amount)"}
          </span>
          <div className="flex gap-2">
            <input
              type="number"
              value={targetValue}
              onChange={(e) => setTargetValue(Math.max(1, Number(e.target.value)))}
              min={1}
              max={targetType === "days" || targetType === "streak" ? 31 : undefined}
              className="flex-1 bg-transparent border border-[var(--line)] rounded-sm p-3 serif text-2xl focus:border-ink/40"
            />
            {targetType === "total" && (
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="km, pages, min…"
                className="w-32 bg-transparent border border-[var(--line)] rounded-sm p-3 text-sm focus:border-ink/40"
              />
            )}
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm hover:bg-ink/5 rounded-sm">Cancel</button>
          <button
            onClick={submit}
            disabled={!name.trim()}
            className="px-5 py-2 text-sm text-white rounded-sm disabled:opacity-40"
            style={{ backgroundColor: COLOR_HEX[color] }}
          >
            {initial ? "Save changes" : "Create habit"}
          </button>
        </div>
      </div>
    </div>
  );
}
