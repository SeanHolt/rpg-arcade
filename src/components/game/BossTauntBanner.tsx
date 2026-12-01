"use client";

import type { ActiveEnemy, PlayerRuntimeState } from "@/lib/rpg/runtime-types";
import { SpriteDisplay } from "./SpriteDisplay";

type Props = {
  player: PlayerRuntimeState;
  allFloorEnemies: ActiveEnemy[];
};

export function BossTauntBanner({ player, allFloorEnemies }: Props) {
  const bosses = allFloorEnemies.filter((e) => e.isBoss);
  if (bosses.length === 0) return null;

  // 1. Check for a newly defeated boss with a defeatLine
  const defeatedBoss = bosses.find((b) => b.currentHp === 0 && b.defeatLine?.trim());
  if (defeatedBoss) {
    return (
      <div className="mt-3 flex w-full items-center gap-3 rounded-xl border border-amber-600/60 bg-amber-950/40 px-4 py-3 text-xs shadow-lg">
        <SpriteDisplay sprite={defeatedBoss.sprite} sizeClass="h-8 w-8" />
        <div>
          <div className="font-bold uppercase tracking-wider text-amber-300">
            💀 {defeatedBoss.name} — Final Words
          </div>
          <p className="mt-0.5 italic text-zinc-200">&ldquo;{defeatedBoss.defeatLine}&rdquo;</p>
        </div>
      </div>
    );
  }

  // 2. Check for a nearby living boss within 4 tiles with an introTaunt
  const nearbyBoss = bosses.find((b) => {
    if (b.currentHp <= 0) return false;
    const dist = Math.abs(b.x - player.x) + Math.abs(b.y - player.y);
    return dist <= 4 && Boolean(b.introTaunt?.trim());
  });

  if (!nearbyBoss) return null;

  return (
    <div className="mt-3 flex w-full items-center gap-3 rounded-xl border border-red-700/70 bg-red-950/40 px-4 py-3 text-xs shadow-lg">
      <SpriteDisplay sprite={nearbyBoss.sprite} sizeClass="h-8 w-8" />
      <div>
        <div className="font-bold uppercase tracking-wider text-red-300">
          👹 {nearbyBoss.name}
        </div>
        <p className="mt-0.5 italic text-zinc-100">&ldquo;{nearbyBoss.introTaunt}&rdquo;</p>
      </div>
    </div>
  );
}
