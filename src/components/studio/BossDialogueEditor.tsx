"use client";

import type { RpgEnemy } from "@/lib/rpg/schema";

type Props = {
  enemy: RpgEnemy;
  onUpdate: (fields: Partial<RpgEnemy>) => void;
};

export function BossDialogueEditor({ enemy, onUpdate }: Props) {
  if (!enemy.isBoss) return null;

  return (
    <div className="space-y-2 border-t border-zinc-800 pt-2 text-xs">
      <div className="font-semibold text-red-300">🗣️ Boss Dialogue &amp; Taunts</div>

      <label className="block">
        <span className="text-[11px] text-zinc-400">
          Opening Battle Cry (Triggers within 4 tiles)
        </span>
        <input
          type="text"
          maxLength={140}
          value={enemy.introTaunt ?? ""}
          onChange={(e) =>
            onUpdate({ introTaunt: e.target.value || undefined })
          }
          placeholder="e.g. Foolish mortal! None leave my crypt alive!"
          className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-zinc-100"
        />
      </label>

      <label className="block">
        <span className="text-[11px] text-zinc-400">
          Defeat Monologue (Triggers when slain)
        </span>
        <input
          type="text"
          maxLength={140}
          value={enemy.defeatLine ?? ""}
          onChange={(e) =>
            onUpdate({ defeatLine: e.target.value || undefined })
          }
          placeholder="e.g. Impossible... the seal is broken..."
          className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-zinc-100"
        />
      </label>
    </div>
  );
}
