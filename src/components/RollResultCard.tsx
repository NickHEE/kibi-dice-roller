import type { RollResult } from "../domain/dice";

const modeLabels: Record<RollResult["mode"], string> = {
  sum: "Sum",
  "drop-lowest": "Drop lowest",
  "drop-highest": "Drop highest"
};

const advantageLabels: Record<RollResult["advantageMode"], string> = {
  normal: "",
  advantage: "Advantage",
  disadvantage: "Disadvantage"
};

interface RollResultCardProps {
  result: RollResult | null;
}

export function RollResultCard({ result }: RollResultCardProps) {
  if (!result) {
    return (
      <section
        aria-label="Current roll result"
        className="flex min-h-64 items-center justify-center rounded-[8px] bg-white p-8 text-center shadow-soft"
      >
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
            Ready
          </p>
          <p className="mt-3 text-5xl font-black sm:text-7xl">Roll</p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Current roll result"
      aria-live="polite"
      className="rounded-[8px] bg-white p-6 shadow-soft sm:p-8"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
            {result.formula}
          </p>
          <h2 className="mt-3 text-7xl font-black leading-none sm:text-8xl">{result.total}</h2>
        </div>
        <div className="rounded-[8px] bg-panel px-4 py-3 text-sm font-bold">
          {advantageLabels[result.advantageMode] || modeLabels[result.mode]}
        </div>
      </div>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[8px] bg-neutral-100 p-4">
          <dt className="text-sm font-bold uppercase tracking-[0.16em] text-neutral-500">
            Rolls
          </dt>
          <dd className="mt-3 flex flex-wrap gap-2">
            {result.rolls.map((roll) => (
              <span
                key={roll.id}
                className={`rounded-[8px] px-3 py-2 font-bold ${
                  roll.used ? "bg-dice text-ink" : "bg-neutral-300 text-neutral-600 line-through"
                }`}
              >
                d{roll.sides}: {roll.value}
              </span>
            ))}
          </dd>
        </div>
        <div className="rounded-[8px] bg-neutral-100 p-4">
          <dt className="text-sm font-bold uppercase tracking-[0.16em] text-neutral-500">
            Modifier
          </dt>
          <dd className="mt-3 text-3xl font-black">
            {result.modifier > 0 ? `+${result.modifier}` : result.modifier}
          </dd>
        </div>
      </dl>
    </section>
  );
}
