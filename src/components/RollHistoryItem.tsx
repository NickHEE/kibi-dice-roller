import type { RollResult } from "../domain/dice";

interface RollHistoryItemProps {
  item: RollResult;
}

export function RollHistoryItem({ item }: RollHistoryItemProps) {
  return (
    <li className="flex items-center justify-between gap-4 rounded-[8px] bg-white px-4 py-3">
      <div>
        <p className="font-bold">{item.formula}</p>
        <p className="text-sm text-neutral-600">
          {new Date(item.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          })}
        </p>
      </div>
      <strong className="text-2xl">{item.total}</strong>
    </li>
  );
}
