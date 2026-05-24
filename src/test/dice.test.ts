import { describe, expect, it } from "vitest";
import {
  calculateRollTotal,
  createDefaultDiceCounts,
  normalizeDiceCounts,
  parseFormula,
  rollDicePool,
  trimHistory
} from "../domain/dice";

const rngFromValues = (values: number[]) => {
  let index = 0;
  return () => values[index++] ?? 0;
};

describe("dice formulas", () => {
  it("parses supported formulas", () => {
    expect(parseFormula("1d20")).toMatchObject({ ok: true });
    expect(parseFormula("2d6+3")).toMatchObject({ ok: true });
    expect(parseFormula("4d8-1")).toMatchObject({ ok: true });
    expect(parseFormula("d20")).toMatchObject({ ok: true });
  });

  it("rejects invalid formulas", () => {
    expect(parseFormula("abc")).toMatchObject({ ok: false });
    expect(parseFormula("2dd6")).toMatchObject({ ok: false });
    expect(parseFormula("0d20")).toMatchObject({ ok: false });
    expect(parseFormula("100d100")).toMatchObject({ ok: false });
  });

  it("enforces modifier bounds", () => {
    expect(parseFormula("1d20+21")).toMatchObject({ ok: false });
    expect(parseFormula("1d20-21")).toMatchObject({ ok: false });
  });
});

describe("dice rolling", () => {
  it("rolls values inside each die range", () => {
    const result = rollDicePool({
      dice: normalizeDiceCounts({ 4: 1, 20: 1 }),
      modifier: 0,
      mode: "sum",
      advantageMode: "normal"
    });

    expect(result.rolls).toHaveLength(2);
    expect(result.rolls[0].value).toBeGreaterThanOrEqual(1);
    expect(result.rolls[0].value).toBeLessThanOrEqual(result.rolls[0].sides);
  });

  it("uses the higher d20 for advantage", () => {
    const result = rollDicePool(
      {
        dice: createDefaultDiceCounts(),
        modifier: 2,
        mode: "sum",
        advantageMode: "advantage"
      },
      rngFromValues([0.1, 0.9])
    );

    expect(result.rolls.map((roll) => roll.value)).toEqual([3, 19]);
    expect(result.total).toBe(21);
    expect(result.rolls[1].used).toBe(true);
  });

  it("uses the lower d20 for disadvantage", () => {
    const result = rollDicePool(
      {
        dice: createDefaultDiceCounts(),
        modifier: 0,
        mode: "sum",
        advantageMode: "disadvantage"
      },
      rngFromValues([0.1, 0.9])
    );

    expect(result.total).toBe(3);
    expect(result.rolls[0].used).toBe(true);
  });

  it("drops the lowest roll", () => {
    const result = rollDicePool(
      {
        dice: normalizeDiceCounts({ 6: 3 }),
        modifier: 1,
        mode: "drop-lowest",
        advantageMode: "normal"
      },
      rngFromValues([0, 0.5, 0.99])
    );

    expect(result.rolls.map((roll) => roll.value)).toEqual([1, 4, 6]);
    expect(result.total).toBe(11);
  });

  it("drops the highest roll", () => {
    const result = rollDicePool(
      {
        dice: normalizeDiceCounts({ 6: 3 }),
        modifier: 0,
        mode: "drop-highest",
        advantageMode: "normal"
      },
      rngFromValues([0, 0.5, 0.99])
    );

    expect(result.rolls.map((roll) => roll.value)).toEqual([1, 4, 6]);
    expect(result.total).toBe(5);
  });

  it("calculates totals from used dice only", () => {
    expect(
      calculateRollTotal(
        [
          { id: "a", sides: 6, value: 6, used: true, dropped: false },
          { id: "b", sides: 6, value: 1, used: false, dropped: true }
        ],
        2
      )
    ).toBe(8);
  });
});

describe("history", () => {
  it("trims history to the newest 20 items", () => {
    const items = Array.from({ length: 25 }, (_, index) => index);

    expect(trimHistory(items)).toHaveLength(20);
    expect(trimHistory(items)[0]).toBe(0);
    expect(trimHistory(items)[19]).toBe(19);
  });
});
