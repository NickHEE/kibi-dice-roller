import type { DiceSides } from "../domain/dice";

interface DiceButtonProps {
  sides: DiceSides;
  count: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export function DiceButton({ sides, count, onIncrement, onDecrement }: DiceButtonProps) {
  const disabled = count === 0;

  return (
    <div className="grid grid-cols-[1fr_auto] items-stretch gap-3">
      <button
        type="button"
        aria-label={`Add one d${sides}`}
        onClick={onIncrement}
        className="group flex min-h-24 items-center justify-center rounded-[8px] bg-dice px-4 text-2xl font-black text-ink transition hover:brightness-95 active:translate-y-0.5 active:brightness-90 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-28"
      >
        d{sides}
      </button>

      <div className="grid w-16 grid-rows-[1fr_auto_1fr] overflow-hidden rounded-[8px] bg-white">
        <button
          type="button"
          aria-label={`Increase d${sides} count`}
          onClick={onIncrement}
          className="flex items-center justify-center bg-panel text-xl transition hover:bg-action active:translate-y-0.5"
        >
          +
        </button>
        <div className="flex h-10 items-center justify-center text-xl font-bold" aria-live="polite">
          {count}
        </div>
        <button
          type="button"
          aria-label={`Decrease d${sides} count`}
          onClick={onDecrement}
          disabled={disabled}
          className="flex items-center justify-center bg-panel text-xl transition hover:bg-action active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          -
        </button>
      </div>
    </div>
  );
}
