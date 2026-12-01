"use client";

import { useState } from "react";
import { useGameStore } from "@/store/useGameStore";

export function TouchControlPad() {
  const { status, activeNpcId, activeSignId, player, movePlayer, rangedAttack, triggerClassSkill } =
    useGameStore();
  const [forceShowDesktop, setForceShowDesktop] = useState(false);

  if (status !== "playing" || !player) return null;

  const disabled = Boolean(activeNpcId || activeSignId);
  const canRanged = player.combatType === "ranged";
  const hasSkill = Boolean(player.skill);
  const skillCooldown = player.skillCooldown ?? 0;

  return (
    <div className="mt-4 w-full">
      <div className="mb-2 hidden justify-end md:flex">
        <button
          type="button"
          onClick={() => setForceShowDesktop((v) => !v)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-400 hover:text-zinc-200"
        >
          🕹️ On-Screen Controls: {forceShowDesktop ? "Shown" : "Hidden"}
        </button>
      </div>

      <div
        className={`${
          forceShowDesktop ? "flex" : "flex md:hidden"
        } items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 select-none`}
      >
        {/* 4-Way Directional Pad */}
        <div className="grid grid-cols-3 gap-1.5">
          <div />
          <button
            type="button"
            disabled={disabled}
            onClick={() => movePlayer(0, -1)}
            aria-label="Move Up"
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-lg font-bold text-zinc-100 active:scale-95 active:bg-emerald-700 disabled:opacity-40"
          >
            ▲
          </button>
          <div />

          <button
            type="button"
            disabled={disabled}
            onClick={() => movePlayer(-1, 0)}
            aria-label="Move Left"
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-lg font-bold text-zinc-100 active:scale-95 active:bg-emerald-700 disabled:opacity-40"
          >
            ◄
          </button>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800/60 bg-zinc-950/50 text-xs text-zinc-600">
            ✚
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => movePlayer(1, 0)}
            aria-label="Move Right"
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-lg font-bold text-zinc-100 active:scale-95 active:bg-emerald-700 disabled:opacity-40"
          >
            ►
          </button>

          <div />
          <button
            type="button"
            disabled={disabled}
            onClick={() => movePlayer(0, 1)}
            aria-label="Move Down"
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-lg font-bold text-zinc-100 active:scale-95 active:bg-emerald-700 disabled:opacity-40"
          >
            ▼
          </button>
          <div />
        </div>

        {/* Ranged & Class Skill Action Buttons */}
        <div className="flex flex-col gap-2">
          {canRanged && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => rangedAttack()}
              className="rounded-xl border border-amber-600/70 bg-amber-950/60 px-4 py-3 text-xs font-bold text-amber-200 active:scale-95 active:bg-amber-800 disabled:opacity-40"
            >
              🏹 Shoot ({player.range}t)
            </button>
          )}

          {hasSkill && (
            <button
              type="button"
              disabled={disabled || skillCooldown > 0}
              onClick={() => triggerClassSkill()}
              className="rounded-xl border border-purple-600/70 bg-purple-950/60 px-4 py-3 text-xs font-bold text-purple-200 active:scale-95 active:bg-purple-800 disabled:opacity-40"
            >
              ⚡ {player.skill?.name ?? "Skill"}
              {skillCooldown > 0 ? ` (${skillCooldown}t)` : ""}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
