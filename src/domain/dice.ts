export const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;

export type DiceSides = (typeof DICE_SIDES)[number];
export type DiceCounts = Record<DiceSides, number>;
export type CalculationMode = "sum" | "drop-lowest" | "drop-highest";
export type AdvantageMode = "normal" | "advantage" | "disadvantage";

export interface DicePool {
  dice: DiceCounts;
  modifier: number;
  mode: CalculationMode;
  advantageMode: AdvantageMode;
}

export interface ParsedFormula {
  dice: DiceCounts;
  modifier: number;
  formula: string;
}

export interface RollDie {
  id: string;
  sides: DiceSides;
  value: number;
  used: boolean;
  dropped: boolean;
}

export interface RollResult {
  id: string;
  timestamp: number;
  formula: string;
  total: number;
  rolls: RollDie[];
  modifier: number;
  mode: CalculationMode;
  advantageMode: AdvantageMode;
}

export const MIN_MODIFIER = -20;
export const MAX_MODIFIER = 20;
export const MAX_DICE_PER_TYPE = 99;
export const HISTORY_LIMIT = 20;

export const createEmptyDiceCounts = (): DiceCounts =>
  DICE_SIDES.reduce((counts, sides) => {
    counts[sides] = 0;
    return counts;
  }, {} as DiceCounts);

export const createDefaultDiceCounts = (): DiceCounts => ({
  ...createEmptyDiceCounts(),
  20: 1
});

export const clampModifier = (value: number): number => {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(MIN_MODIFIER, Math.min(MAX_MODIFIER, Math.trunc(value)));
};

export const isDiceSides = (value: number): value is DiceSides =>
  DICE_SIDES.includes(value as DiceSides);

export const normalizeDiceCounts = (input: Partial<Record<DiceSides, number>>): DiceCounts =>
  DICE_SIDES.reduce((counts, sides) => {
    const value = input[sides] ?? 0;
    counts[sides] = Math.max(0, Math.min(MAX_DICE_PER_TYPE, Math.trunc(value)));
    return counts;
  }, {} as DiceCounts);

export const hasAnyDice = (dice: DiceCounts): boolean =>
  DICE_SIDES.some((sides) => dice[sides] > 0);

export const getTotalDiceCount = (dice: DiceCounts): number =>
  DICE_SIDES.reduce((sum, sides) => sum + dice[sides], 0);

export const supportsAdvantage = (dice: DiceCounts): boolean =>
  dice[20] === 1 && getTotalDiceCount(dice) === 1;

export const buildFormula = (dice: DiceCounts, modifier = 0): string => {
  const diceText = DICE_SIDES.filter((sides) => dice[sides] > 0)
    .map((sides) => `${dice[sides]}d${sides}`)
    .join("+");

  const base = diceText || "0";
  const clampedModifier = clampModifier(modifier);

  if (clampedModifier > 0) {
    return `${base}+${clampedModifier}`;
  }

  if (clampedModifier < 0) {
    return `${base}${clampedModifier}`;
  }

  return base;
};

export type ParseFormulaResult =
  | { ok: true; value: ParsedFormula }
  | { ok: false; error: string };

export type RollFormulaResult =
  | { ok: true; value: RollResult }
  | { ok: false; error: string };

export const parseFormula = (rawFormula: string): ParseFormulaResult => {
  const formula = rawFormula.trim().toLowerCase().replace(/\s+/g, "");
  const match = formula.match(/^(\d*)d(\d+)([+-]\d+)?$/);

  if (!match) {
    return { ok: false, error: "Use a formula like d20, 2d6+3, or 4d8-1." };
  }

  const count = match[1] === "" ? 1 : Number(match[1]);
  const sides = Number(match[2]);
  const modifier = match[3] ? Number(match[3]) : 0;

  if (!Number.isInteger(count) || count < 1 || count > MAX_DICE_PER_TYPE) {
    return { ok: false, error: "Dice count must be between 1 and 99." };
  }

  if (!isDiceSides(sides)) {
    return { ok: false, error: "Choose d4, d6, d8, d10, d12, d20, or d100." };
  }

  if (modifier < MIN_MODIFIER || modifier > MAX_MODIFIER) {
    return { ok: false, error: "Modifier must be between -20 and +20." };
  }

  const dice = createEmptyDiceCounts();
  dice[sides] = count;

  return {
    ok: true,
    value: {
      dice,
      modifier,
      formula: buildFormula(dice, modifier)
    }
  };
};

const nextId = (): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const rollSingleDie = (sides: DiceSides, rng: () => number): number =>
  Math.floor(rng() * sides) + 1;

const markDroppedDice = (rolls: RollDie[], mode: CalculationMode): RollDie[] => {
  if (mode === "sum" || rolls.length < 2) {
    return rolls.map((roll) => ({ ...roll, used: true, dropped: false }));
  }

  const targetValue =
    mode === "drop-lowest"
      ? Math.min(...rolls.map((roll) => roll.value))
      : Math.max(...rolls.map((roll) => roll.value));
  const dropIndex = rolls.findIndex((roll) => roll.value === targetValue);

  return rolls.map((roll, index) => ({
    ...roll,
    used: index !== dropIndex,
    dropped: index === dropIndex
  }));
};

export const calculateRollTotal = (rolls: RollDie[], modifier: number): number =>
  rolls.reduce((total, roll) => total + (roll.used ? roll.value : 0), 0) + modifier;

export const rollDicePool = (
  pool: DicePool,
  rng: () => number = Math.random
): RollResult => {
  const dice = normalizeDiceCounts(pool.dice);
  const modifier = clampModifier(pool.modifier);
  const advantageMode = supportsAdvantage(dice) ? pool.advantageMode : "normal";
  let rolls: RollDie[] = [];

  if (advantageMode !== "normal") {
    const values = [rollSingleDie(20, rng), rollSingleDie(20, rng)];
    const usedValue =
      advantageMode === "advantage" ? Math.max(...values) : Math.min(...values);

    rolls = values.map((value, index) => ({
      id: `${Date.now()}-d20-${index}`,
      sides: 20,
      value,
      used: value === usedValue && values.indexOf(value) === index,
      dropped: value !== usedValue || values.indexOf(value) !== index
    }));
  } else {
    rolls = DICE_SIDES.flatMap((sides) =>
      Array.from({ length: dice[sides] }, (_, index) => ({
        id: `${Date.now()}-d${sides}-${index}`,
        sides,
        value: rollSingleDie(sides, rng),
        used: true,
        dropped: false
      }))
    );
    rolls = markDroppedDice(rolls, pool.mode);
  }

  return {
    id: nextId(),
    timestamp: Date.now(),
    formula: buildFormula(dice, modifier),
    total: calculateRollTotal(rolls, modifier),
    rolls,
    modifier,
    mode: advantageMode === "normal" ? pool.mode : "sum",
    advantageMode
  };
};

export const rollFormula = (
  rawFormula: string,
  mode: CalculationMode,
  advantageMode: AdvantageMode,
  rng: () => number = Math.random
): RollFormulaResult => {
  const parsed = parseFormula(rawFormula);

  if (!parsed.ok) {
    return parsed;
  }

  return {
    ok: true,
    value: rollDicePool(
      {
        dice: parsed.value.dice,
        modifier: parsed.value.modifier,
        mode,
        advantageMode
      },
      rng
    )
  };
};

export const trimHistory = <T>(history: T[]): T[] => history.slice(0, HISTORY_LIMIT);
