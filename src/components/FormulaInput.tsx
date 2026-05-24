import { FormEvent, KeyboardEvent, useState } from "react";

interface FormulaInputProps {
  error: string;
  onSubmit: (formula: string) => void;
}

export function FormulaInput({ error, onSubmit }: FormulaInputProps) {
  const [formula, setFormula] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(formula);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onSubmit(formula);
    }
  };

  return (
    <form className="space-y-2" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="custom-formula">
        Custom dice formula
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="custom-formula"
          value={formula}
          onChange={(event) => setFormula(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="2d6+3"
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? "formula-error" : undefined}
          className="min-h-12 flex-1 rounded-[8px] border-2 border-transparent bg-white px-4 text-lg font-semibold"
        />
        <button
          type="submit"
          aria-label="Roll custom formula"
          className="min-h-12 rounded-[8px] bg-action px-6 font-bold transition hover:brightness-95 active:translate-y-0.5"
        >
          Roll Formula
        </button>
      </div>
      {error ? (
        <p id="formula-error" className="text-sm font-semibold text-red-700">
          {error}
        </p>
      ) : null}
    </form>
  );
}
