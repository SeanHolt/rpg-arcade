"use client";

import type { RpgBlueprint, RpgFloor } from "@/lib/rpg/schema";
import type { ActiveEnemy, PlayerRuntimeState } from "@/lib/rpg/runtime-types";
import type { ActiveCompanion } from "@/lib/rpg/companion-helpers";
import { DUNGEON_THEMES, type ThemeId } from "@/lib/rpg/themes";
import { resolveTileSprite } from "@/lib/rpg/tile-resolver";
import { getBlockPosition, isPuzzleGateOpen, type CoordMap } from "@/lib/rpg/puzzle-helpers";
import { SpriteDisplay } from "@/components/game/SpriteDisplay";

type Props = {
  floor: RpgFloor;
  themeId?: ThemeId;
  customSprites?: RpgBlueprint["customSprites"];
  fogOfWar: boolean;
  exploredTiles: string[];
  player: PlayerRuntimeState;
  enemies: ActiveEnemy[];
  openedChests: string[];
  usedShrines: string[];
  brokenWalls?: string[];
  blockPositions?: CoordMap;
  pulledLevers?: string[];
  goldTrail?: string[];
  activeCompanion?: ActiveCompanion | null;
  ghostPos?: { x: number; y: number } | null;
  onAttackEnemy?: (enemyId: string) => void;
};

export function DungeonGrid({
  floor,
  themeId,
  customSprites,
  fogOfWar,
  exploredTiles,
  player,
  enemies,
  openedChests,
  usedShrines,
  brokenWalls = [],
  blockPositions = {},
  pulledLevers = [],
  goldTrail = [],
  activeCompanion = null,
  ghostPos = null,
  onAttackEnemy,
}: Props) {
  const theme = DUNGEON_THEMES[themeId ?? "crypt"] ?? DUNGEON_THEMES.crypt;
  const cols = floor.grid.at(0)?.length ?? 10;

  return (
    <div
      className="inline-grid gap-0.5 rounded-xl border border-zinc-800 bg-zinc-950 p-3 shadow-inner"
      style={{ gridTemplateColumns: `repeat(${cols}, 2.25rem)` }}
    >
      {floor.grid.map((row, y) =>
        row.split("").map((tile, x) => {
          const tileKey = `${floor.id}:${x},${y}`;
          const isVisible = !fogOfWar || exploredTiles.includes(tileKey);

          if (!isVisible) {
            return (
              <div
                key={`${x}-${y}`}
                className="flex h-9 w-9 items-center justify-center rounded bg-zinc-950/90 text-zinc-800"
              >
                ▪
              </div>
            );
          }

          const isPlayer = player.x === x && player.y === y;
          const isGhost = Boolean(ghostPos && ghostPos.x === x && ghostPos.y === y && !isPlayer);
          const isTrailingPet = Boolean(
            activeCompanion &&
              activeCompanion.currentX === x &&
              activeCompanion.currentY === y &&
              !isPlayer
          );
          const floorPet = !activeCompanion
            ? (floor.companions ?? []).find((c) => c.x === x && c.y === y)
            : undefined;

          const enemy = enemies.find((e) => e.x === x && e.y === y && e.currentHp > 0);
          const npc = (floor.npcs ?? []).find((n) => n.x === x && n.y === y);
          const chest = (floor.chests ?? []).find(
            (c) => c.x === x && c.y === y && !openedChests.includes(c.id)
          );
          const prop = (floor.props ?? []).find((p) => p.x === x && p.y === y);
          const portal = (floor.portals ?? []).find((pt) => pt.x === x && pt.y === y);
          const trap = (floor.traps ?? []).find((tr) => tr.x === x && tr.y === y);
          const secretWall = (floor.secretWalls ?? []).find((sw) => sw.x === x && sw.y === y);
          const isBrokenWall = Boolean(secretWall && brokenWalls.includes(secretWall.id));
          const sign = (floor.signs ?? []).find((s) => s.x === x && s.y === y);
          const pushBlock = (floor.pushBlocks ?? []).find((b) => {
            const p = getBlockPosition(b, blockPositions);
            return p.x === x && p.y === y;
          });
          const plate = (floor.pressurePlates ?? []).find((p) => p.x === x && p.y === y);
          const lever = (floor.levers ?? []).find((l) => l.x === x && l.y === y);
          const gate = (floor.puzzleGates ?? []).find((g) => g.x === x && g.y === y);
          const gateOpen = gate
            ? isPuzzleGateOpen(floor, gate.id, blockPositions, pulledLevers, {
                x: player.x,
                y: player.y,
              })
            : false;

          const hasGoldTrail = !isPlayer && goldTrail.includes(tileKey);
          const dist = Math.abs(player.x - x) + Math.abs(player.y - y);
          const canRangedHit =
            Boolean(enemy) &&
            player.combatType === "ranged" &&
            dist >= 1 &&
            dist <= player.range;

          const effectiveTile = isBrokenWall ? "." : tile;
          const baseBg =
            effectiveTile === "#"
              ? theme.wallBg
              : effectiveTile === "S"
                ? theme.stairsBg
                : effectiveTile === "H"
                  ? theme.shrineBg
                  : theme.floorBg;
          const baseSprite = resolveTileSprite(effectiveTile, x, y, floor, customSprites);

          const trapIcon =
            trap?.trapType === "poison_vent"
              ? "🧪"
              : trap?.trapType === "lava_crack"
                ? "🌋"
                : "⚙️";

          return (
            <div
              key={`${x}-${y}`}
              onClick={() => canRangedHit && enemy && onAttackEnemy?.(enemy.id)}
              title={canRangedHit ? `Click to shoot ${enemy?.name}` : undefined}
              className={`relative flex h-9 w-9 items-center justify-center rounded transition ${baseBg} ${
                hasGoldTrail ? "ring-1 ring-amber-400/60 bg-amber-500/15" : ""
              } ${canRangedHit ? "cursor-crosshair ring-2 ring-amber-400" : ""}`}
            >
              {baseSprite && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-85">
                  <SpriteDisplay sprite={baseSprite} sizeClass="h-8 w-8" />
                </div>
              )}

              {prop && !isPlayer && !enemy && !npc && !chest && effectiveTile !== "#" && (
                <div className="pointer-events-none relative z-10 flex items-center justify-center">
                  <SpriteDisplay
                    sprite={prop.sprite}
                    frame2={prop.spriteFrame2}
                    alt="Prop"
                    sizeClass="h-7 w-7"
                  />
                </div>
              )}

              {isGhost && (
                <span
                  title="#1 Speedrun Ghost"
                  className="pointer-events-none absolute -top-1 -right-1 z-20 animate-bounce text-sm opacity-80"
                >
                  👻
                </span>
              )}

              <div className="relative z-10 flex items-center justify-center">
                {isPlayer ? (
                  <SpriteDisplay
                    sprite={player.sprite}
                    frame2={player.spriteFrame2}
                    alt={player.name}
                  />
                ) : isTrailingPet && activeCompanion ? (
                  <SpriteDisplay
                    sprite={activeCompanion.sprite}
                    frame2={activeCompanion.spriteFrame2}
                    alt={activeCompanion.name}
                  />
                ) : floorPet ? (
                  <SpriteDisplay
                    sprite={floorPet.sprite}
                    frame2={floorPet.spriteFrame2}
                    alt={floorPet.name}
                  />
                ) : enemy ? (
                  <SpriteDisplay
                    sprite={enemy.sprite}
                    frame2={enemy.spriteFrame2}
                    alt={enemy.name}
                  />
                ) : npc ? (
                  <SpriteDisplay
                    sprite={npc.sprite}
                    frame2={npc.spriteFrame2}
                    alt={npc.name}
                  />
                ) : chest ? (
                  <SpriteDisplay sprite={customSprites?.chest ?? theme.chestIcon} alt="Chest" />
                ) : pushBlock ? (
                  <span className="text-lg">📦</span>
                ) : gate ? (
                  <span title={gate.label} className="text-lg">
                    {gateOpen ? "🔓" : "🚧"}
                  </span>
                ) : sign ? (
                  <span title={sign.title} className="text-lg">
                    📜
                  </span>
                ) : lever ? (
                  <span className="text-lg">🕹️</span>
                ) : plate ? (
                  <span className="text-sm">🔘</span>
                ) : portal ? (
                  <span
                    title={`Portal → (${portal.targetX}, ${portal.targetY})`}
                    className={`text-lg drop-shadow ${
                      portal.color === "purple"
                        ? "text-purple-400"
                        : portal.color === "amber"
                          ? "text-amber-400"
                          : "text-cyan-400"
                    }`}
                  >
                    🌀
                  </span>
                ) : trap && effectiveTile !== "#" ? (
                  <span title={`Trap (${trap.damage} dmg)`} className="text-sm opacity-90">
                    {trapIcon}
                  </span>
                ) : secretWall && !isBrokenWall ? (
                  <span title="Cracked Wall" className="text-xs opacity-40">
                    🧱
                  </span>
                ) : effectiveTile === "S" ? (
                  <SpriteDisplay sprite={customSprites?.stairs ?? theme.stairsIcon} alt="Stairs" />
                ) : effectiveTile === "H" && !usedShrines.includes(tileKey) ? (
                  <SpriteDisplay
                    sprite={customSprites?.shrine ?? theme.shrineIcon}
                    frame2={customSprites?.shrineFrame2}
                    alt="Shrine"
                  />
                ) : null}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
