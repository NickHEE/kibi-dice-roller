import { useState } from "react";
import type { CalculationMode, DiceCounts } from "../domain/dice";

export interface DicePreset {
  id: string;
  name: string;
  dice: DiceCounts;
  modifier: number;
  mode: CalculationMode;
}

interface SavedCombosDrawerProps {
  isOpen: boolean;
  presets: DicePreset[];
  currentPresetId: string | null;
  onClose: () => void;
  onLoad: (preset: DicePreset) => void;
  onSave: (name: string) => void;
  onUpdate: (presetId: string) => void;
  onDelete: (presetId: string) => void;
}

export function SavedCombosDrawer({
  isOpen,
  presets,
  currentPresetId,
  onClose,
  onLoad,
  onSave,
  onUpdate,
  onDelete
}: SavedCombosDrawerProps) {
  const [name, setName] = useState("");

  if (!isOpen) {
    return null;
  }

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return;
    }

    onSave(trimmedName);
    setName("");
  };

  return (
    <div
      className="absolute inset-x-0 top-0 z-20 origin-top bg-tab px-6 pb-8 pt-24 text-ink shadow-soft"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em]">Saved Sets</p>
            <h2 className="mt-2 text-3xl font-black">Dice combinations</h2>
          </div>
          <button
            type="button"
            aria-label="Close saved combinations"
            onClick={onClose}
            className="min-h-11 rounded-[8px] bg-white px-5 font-bold transition hover:brightness-95 active:translate-y-0.5"
          >
            Close
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="preset-name">
            Preset name
          </label>
          <input
            id="preset-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Preset name"
            className="min-h-12 flex-1 rounded-[8px] border-2 border-transparent bg-white px-4 font-semibold"
          />
          <button
            type="button"
            aria-label="Save current dice combination"
            onClick={handleSave}
            disabled={!name.trim()}
            className="min-h-12 rounded-[8px] bg-action px-6 font-bold transition hover:brightness-95 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save Current
          </button>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {presets.map((preset) => (
            <article key={preset.id} className="rounded-[8px] bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black">{preset.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-neutral-600">
                    Modifier {preset.modifier > 0 ? `+${preset.modifier}` : preset.modifier} |{" "}
                    {preset.mode}
                  </p>
                </div>
                {preset.id === currentPresetId ? (
                  <span className="rounded-[8px] bg-panel px-2 py-1 text-xs font-black">
                    Active
                  </span>
                ) : null}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-label={`Load ${preset.name}`}
                  onClick={() => onLoad(preset)}
                  className="rounded-[8px] bg-action px-4 py-2 font-bold"
                >
                  Load
                </button>
                <button
                  type="button"
                  aria-label={`Update ${preset.name}`}
                  onClick={() => onUpdate(preset.id)}
                  className="rounded-[8px] bg-panel px-4 py-2 font-bold"
                >
                  Update
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${preset.name}`}
                  onClick={() => onDelete(preset.id)}
                  className="rounded-[8px] bg-danger px-4 py-2 font-bold"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
