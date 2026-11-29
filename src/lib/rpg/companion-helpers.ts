import type { RpgCompanion } from "./schema";
import type { ActiveEnemy, PlayerRuntimeState } from "./runtime-types";

export type ActiveCompanion = RpgCompanion & {
  currentX: number;
  currentY: number;
};

export function runCompanionTurnPhase(
  companion: ActiveCompanion | null,
  player: PlayerRuntimeState,
  enemies: ActiveEnemy[]
): {
  updatedPlayer: PlayerRuntimeState;
  updatedEnemies: ActiveEnemy[];
  companionLog?: string;
} {
  if (!companion) {
    return { updatedPlayer: player, updatedEnemies: enemies };
  }

  if (companion.role === "healer") {
    if (player.hp < player.maxHp) {
      const healed = Math.min(player.maxHp, player.hp + companion.power);
      const gained = healed - player.hp;
      return {
        updatedPlayer: { ...player, hp: healed },
        updatedEnemies: enemies,
        companionLog: `🧚 ${companion.name} mended your wounds for +${gained} HP!`,
      };
    }
    return { updatedPlayer: player, updatedEnemies: enemies };
  }

  // Striker role: attacks any living enemy within 1 tile of hero or companion
  const targetIdx = enemies.findIndex((e) => {
    if (e.currentHp <= 0) return false;
    const distHero = Math.abs(e.x - player.x) + Math.abs(e.y - player.y);
    const distPet = Math.abs(e.x - companion.currentX) + Math.abs(e.y - companion.currentY);
    return distHero <= 1 || distPet <= 1;
  });

  if (targetIdx === -1) {
    return { updatedPlayer: player, updatedEnemies: enemies };
  }

  const target = enemies[targetIdx];
  const nextHp = Math.max(0, target.currentHp - companion.power);
  const nextEnemies = enemies.map((e, idx) =>
    idx === targetIdx ? { ...e, currentHp: nextHp } : e
  );

  return {
    updatedPlayer: player,
    updatedEnemies: nextEnemies,
    companionLog:
      nextHp === 0
        ? `🐾 ${companion.name} finished off ${target.name} for ${companion.power} dmg!`
        : `🐾 ${companion.name} struck ${target.name} for ${companion.power} dmg (${nextHp}/${target.hp} HP)!`,
  };
}
