import { useEffect, useMemo, useState } from "react";
import { DiceButton } from "./components/DiceButton";
import { FormulaInput } from "./components/FormulaInput";
import { RollHistoryItem } from "./components/RollHistoryItem";
import { RollResultCard } from "./components/RollResultCard";
import { DicePreset, SavedCombosDrawer } from "./components/SavedCombosDrawer";
import {
  CalculationMode,
  DiceCounts,
  DICE_SIDES,
  AdvantageMode,
  buildFormula,
  clampModifier,
  createDefaultDiceCounts,
  normalizeDiceCounts,
  parseFormula,
  rollDicePool,
  rollFormula,
  RollResult,
  supportsAdvantage,
  trimHistory
} from "./domain/dice";
import {
  HISTORY_STORAGE_KEY,
  PRESETS_STORAGE_KEY,
  readFromStorage,
  writeToStorage
} from "./lib/storage";

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const starterPresets: DicePreset[] = [
  {
    id: "preset-check",
    name: "Ability Check",
    dice: createDefaultDiceCounts(),
    modifier: 0,
    mode: "sum"
  },
  {
    id: "preset-eldritch",
    name: "Eldritch Blast",
    dice: normalizeDiceCounts({ 8: 4 }),
    modifier: 0,
    mode: "sum"
  },
  {
    id: "preset-fireball",
    name: "Fireball",
    dice: normalizeDiceCounts({ 6: 8 }),
    modifier: 0,
    mode: "sum"
  }
];

const modeLabels: Record<CalculationMode, string> = {
  sum: "Sum all dice",
  "drop-lowest": "Drop lowest roll",
  "drop-highest": "Drop highest roll"
};

const advantageLabels: Record<AdvantageMode, string> = {
  normal: "Normal",
  advantage: "Advantage",
  disadvantage: "Disadvantage"
};

function App() {
  const [dice, setDice] = useState<DiceCounts>(() => createDefaultDiceCounts());
  const [modifier, setModifier] = useState(0);
  const [mode, setMode] = useState<CalculationMode>("sum");
  const [advantageMode, setAdvantageMode] = useState<AdvantageMode>("normal");
  const [result, setResult] = useState<RollResult | null>(null);
  const [history, setHistory] = useState<RollResult[]>(() =>
    readFromStorage<RollResult[]>(HISTORY_STORAGE_KEY, [])
  );
  const [presets, setPresets] = useState<DicePreset[]>(() =>
    readFromStorage<DicePreset[]>(PRESETS_STORAGE_KEY, starterPresets)
  );
  const [currentPresetId, setCurrentPresetId] = useState<string | null>("preset-check");
  const [formulaError, setFormulaError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const formula = useMemo(() => buildFormula(dice, modifier), [dice, modifier]);
  const canUseAdvantage = supportsAdvantage(dice);

  useEffect(() => {
    writeToStorage(HISTORY_STORAGE_KEY, history);
  }, [history]);

  useEffect(() => {
    writeToStorage(PRESETS_STORAGE_KEY, presets);
  }, [presets]);

  useEffect(() => {
    if (!canUseAdvantage && advantageMode !== "normal") {
      setAdvantageMode("normal");
    }
  }, [advantageMode, canUseAdvantage]);

  const addHistoryItem = (roll: RollResult) => {
    setResult(roll);
    setHistory((items) => trimHistory([roll, ...items]));
  };

  const updateDiceCount = (sides: keyof DiceCounts, delta: number) => {
    setCurrentPresetId(null);
    setDice((current) =>
      normalizeDiceCounts({
        ...current,
        [sides]: current[sides] + delta
      })
    );
  };

  const handleRoll = () => {
    setFormulaError("");

    if (!DICE_SIDES.some((sides) => dice[sides] > 0)) {
      setFormulaError("Choose at least one die before rolling.");
      return;
    }

    addHistoryItem(
      rollDicePool({
        dice,
        modifier,
        mode,
        advantageMode
      })
    );
  };

  const handleFormulaRoll = (rawFormula: string) => {
    const parsed = parseFormula(rawFormula);

    if (!parsed.ok) {
      setFormulaError(parsed.error);
      return;
    }

    const roll = rollFormula(rawFormula, mode, advantageMode);
    if (!roll.ok) {
      setFormulaError(roll.error);
      return;
    }

    setFormulaError("");
    setDice(parsed.value.dice);
    setModifier(parsed.value.modifier);
    setCurrentPresetId(null);
    addHistoryItem(roll.value);
  };

  const handleModifierChange = (value: string) => {
    setCurrentPresetId(null);
    setModifier(clampModifier(Number(value)));
  };

  const handleLoadPreset = (preset: DicePreset) => {
    setDice(normalizeDiceCounts(preset.dice));
    setModifier(clampModifier(preset.modifier));
    setMode(preset.mode);
    setAdvantageMode("normal");
    setCurrentPresetId(preset.id);
    setDrawerOpen(false);
  };

  const handleSavePreset = (name: string) => {
    const preset: DicePreset = {
      id: createId(),
      name,
      dice,
      modifier,
      mode
    };
    setPresets((items) => [preset, ...items]);
    setCurrentPresetId(preset.id);
  };

  const handleUpdatePreset = (presetId: string) => {
    setPresets((items) =>
      items.map((preset) =>
        preset.id === presetId
          ? {
              ...preset,
              dice,
              modifier,
              mode
            }
          : preset
      )
    );
    setCurrentPresetId(presetId);
  };

  const handleDeletePreset = (presetId: string) => {
    setPresets((items) => items.filter((preset) => preset.id !== presetId));
    if (presetId === currentPresetId) {
      setCurrentPresetId(null);
    }
  };

  const resetDice = () => {
    setDice(createDefaultDiceCounts());
    setModifier(0);
    setMode("sum");
    setAdvantageMode("normal");
    setCurrentPresetId("preset-check");
    setFormulaError("");
  };

  return (
    <main className="min-h-screen bg-neutral-100 text-ink">
      <div className="mx-auto flex min-h-screen max-w-[1920px] flex-col bg-canvas lg:flex-row">
        <aside className="w-full bg-white px-5 py-6 sm:px-10 lg:w-[38.125%] lg:px-20 lg:py-14">
          <header className="rounded-[8px] bg-panel px-6 py-5">
            <p className="text-sm font-black uppercase tracking-[0.18em] text-neutral-600">
              Kibi Dice
            </p>
            <h1 className="mt-1 text-3xl font-black sm:text-4xl">Dice Roller</h1>
          </header>

          <section className="mt-8">
            <div className="grid gap-5 sm:grid-cols-2">
              {DICE_SIDES.map((sides) => (
                <DiceButton
                  key={sides}
                  sides={sides}
                  count={dice[sides]}
                  onIncrement={() => updateDiceCount(sides, 1)}
                  onDecrement={() => updateDiceCount(sides, -1)}
                />
              ))}
            </div>
          </section>

          <section className="mt-8 rounded-[8px] bg-neutral-100 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.18em] text-neutral-500">
                  Current Formula
                </p>
                <p className="mt-2 break-all text-2xl font-black">{formula}</p>
              </div>
              <label className="min-w-28">
                <span className="text-sm font-bold text-neutral-600">Modifier</span>
                <input
                  type="number"
                  min="-20"
                  max="20"
                  value={modifier}
                  onChange={(event) => handleModifierChange(event.target.value)}
                  className="mt-2 h-12 w-full rounded-[8px] border-0 bg-white px-3 text-center text-xl font-black"
                />
              </label>
            </div>
          </section>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-label="Roll selected dice"
              onClick={handleRoll}
              className="min-h-16 rounded-full bg-action px-6 text-xl font-black transition hover:brightness-95 active:translate-y-0.5"
            >
              Roll Dice
            </button>
            <button
              type="button"
              aria-label="Reset dice to default"
              onClick={resetDice}
              className="min-h-16 rounded-full bg-danger px-6 text-xl font-black transition hover:brightness-95 active:translate-y-0.5"
            >
              Reset
            </button>
          </div>
        </aside>

        <section className="relative min-h-screen flex-1 overflow-hidden bg-panel px-5 py-6 sm:px-10 lg:px-14 lg:py-10">
          <SavedCombosDrawer
            isOpen={drawerOpen}
            presets={presets}
            currentPresetId={currentPresetId}
            onClose={() => setDrawerOpen(false)}
            onLoad={handleLoadPreset}
            onSave={handleSavePreset}
            onUpdate={handleUpdatePreset}
            onDelete={handleDeletePreset}
          />

          <div className="relative z-10 mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="rounded-b-[8px] bg-tab px-8 py-4 font-black">
                {formula}
              </div>
              <button
                type="button"
                aria-label="Open saved dice combinations"
                onClick={() => setDrawerOpen(true)}
                className="min-h-14 rounded-full bg-action px-8 font-black transition hover:brightness-95 active:translate-y-0.5"
              >
                Combinations
              </button>
            </div>

            <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_auto]">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Advantage mode">
                {(Object.keys(advantageLabels) as AdvantageMode[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-label={`Set ${advantageLabels[option]} mode`}
                    disabled={option !== "normal" && !canUseAdvantage}
                    onClick={() => setAdvantageMode(option)}
                    className={`rounded-[8px] px-4 py-3 font-bold transition active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 ${
                      advantageMode === option ? "bg-dice" : "bg-white"
                    }`}
                  >
                    {advantageLabels[option]}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-3">
                <span className="font-bold">Formula Mode</span>
                <select
                  value={mode}
                  onChange={(event) => setMode(event.target.value as CalculationMode)}
                  className="min-h-12 rounded-[8px] border-0 bg-white px-4 font-bold"
                >
                  {(Object.keys(modeLabels) as CalculationMode[]).map((option) => (
                    <option key={option} value={option}>
                      {modeLabels[option]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <RollResultCard result={result} />

            <section className="mt-6 rounded-[8px] bg-neutral-200 p-5">
              <h2 className="mb-4 text-xl font-black">Custom Formula</h2>
              <FormulaInput error={formulaError} onSubmit={handleFormulaRoll} />
            </section>

            <section className="mt-6">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-black">Roll History</h2>
                <button
                  type="button"
                  aria-label="Clear roll history"
                  onClick={() => setHistory([])}
                  className="rounded-[8px] bg-danger px-4 py-2 font-bold transition hover:brightness-95 active:translate-y-0.5"
                >
                  Clear
                </button>
              </div>
              {history.length > 0 ? (
                <ol className="grid gap-3">
                  {history.map((item) => (
                    <RollHistoryItem key={item.id} item={item} />
                  ))}
                </ol>
              ) : (
                <p className="rounded-[8px] bg-white px-4 py-5 font-semibold text-neutral-600">
                  No rolls yet.
                </p>
              )}
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;
