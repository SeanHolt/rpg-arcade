import { describe, expect, it } from "vitest";
import { createDailyBlueprint } from "@/lib/rpg/daily-generator";
import { validateDungeonBlueprint } from "@/lib/rpg/dungeon-validator";
import { checkBossPhase2Transform } from "@/lib/rpg/boss-phase-helper";
import { isPuzzleGateOpen } from "@/lib/rpg/puzzle-helpers";
import {
  getGhostPositionAtTurn,
  parseGhostFrames,
  serializeGhostFrames,
} from "@/lib/rpg/ghost-replay";
import { applyEndlessMutatorsToBlueprint } from "@/lib/rpg/endless-mutators";

describe("Daily Generator & BFS Dungeon Validator", () => {
  it("generates a deterministic, fully reachable daily dungeon for a given date", () => {
    const bpA = createDailyBlueprint("2026-12-01");
    const bpB = createDailyBlueprint("2026-12-01");
    expect(bpA).toEqual(bpB);

    const report = validateDungeonBlueprint(bpA);
    expect(report.score).toBe("Ready to Publish");
  });

  it("flags unreachable chests walled off from the player spawn", () => {
    const bp = createDailyBlueprint("2026-12-01");
    // Surround top-right chest (12, 1) with walls
    const grid = [...bp.floors[0].grid];
    grid[1] = grid[1].slice(0, 11) + "#.#";
    grid[2] = grid[2].slice(0, 11) + "###";
    bp.floors[0].grid = grid;

    const report = validateDungeonBlueprint(bp);
    expect(report.score).toBe("Broken Pathing");
    expect(report.findings.some((f) => f.level === "error" && f.message.includes("Chest"))).toBe(
      true
    );
  });
});

describe("Boss Phase 2 Transformations", () => {
  it("transforms a boss when HP drops to or below triggerHpPercent", () => {
    const transformed = checkBossPhase2Transform({
      id: "boss-1",
      name: "Crypt Lord",
      sprite: "💀",
      x: 5,
      y: 5,
      hp: 100,
      currentHp: 50,
      atk: 10,
      def: 3,
      xpReward: 100,
      isBoss: true,
      element: "none",
      aiBehavior: "hunter",
      statuses: [],
      isChargingSpecial: false,
      specialCooldown: 3,
      hasTransformed: false,
      phase2: {
        triggerHpPercent: 50,
        name: "Ascended Lich",
        sprite: "🔥",
        atkBonus: 6,
        defBonus: 2,
        element: "fire",
        battleCry: "Rise from ashes!",
      },
    });

    expect(transformed.enemy.hasTransformed).toBe(true);
    expect(transformed.enemy.name).toBe("Ascended Lich");
    expect(transformed.enemy.atk).toBe(16);
    expect(transformed.enemy.def).toBe(5);
    expect(transformed.enemy.element).toBe("fire");
    expect(transformed.transformLog).toContain("Ascended Lich");
  });
});

describe("Puzzle Gate & Ghost Replay Helpers", () => {
  it("unlocks a puzzle gate only when linked plates are pressed and levers pulled", () => {
    const bp = createDailyBlueprint("2026-12-01");
    const floor = {
      ...bp.floors[0],
      pushBlocks: [{ id: "b1", x: 2, y: 2 }],
      pressurePlates: [{ id: "p1", x: 3, y: 2, gateId: "g1" }],
      levers: [{ id: "l1", x: 4, y: 2, gateId: "g1" }],
      puzzleGates: [{ id: "g1", x: 5, y: 2, label: "Vault Gate" }],
    };

    expect(isPuzzleGateOpen(floor, "g1", {}, [])).toBe(false);
    expect(isPuzzleGateOpen(floor, "g1", { b1: { x: 3, y: 2 } }, [])).toBe(false);
    expect(isPuzzleGateOpen(floor, "g1", { b1: { x: 3, y: 2 } }, ["l1"])).toBe(true);
  });

  it("serializes and resolves ghost replay positions by turn", () => {
    const raw = serializeGhostFrames([
      { floorId: "f1", x: 1, y: 1 },
      { floorId: "f1", x: 2, y: 1 },
      { floorId: "f2", x: 3, y: 3 },
    ]);
    const frames = parseGhostFrames(raw);
    const ghost = {
      holderName: "SpeedKing",
      heroClass: "Ranger",
      turnsTaken: 2,
      frames,
    };

    expect(getGhostPositionAtTurn(ghost, 1, "f1")).toEqual({ x: 2, y: 1 });
    expect(getGhostPositionAtTurn(ghost, 2, "f1")).toBeNull();
    expect(getGhostPositionAtTurn(ghost, 2, "f2")).toEqual({ x: 3, y: 3 });
  });
});

describe("Endless Mutators", () => {
  it("applies Glass Cannon and Abyssal Fog modifiers deterministically", () => {
    const base = createDailyBlueprint("2026-12-01");
    const mutated = applyEndlessMutatorsToBlueprint(base, "ABYSS-TEST1", [
      "glass_cannon",
      "blindfolded",
    ]);

    expect(mutated.player.maxHp).toBe(30);
    expect(mutated.player.atk).toBe(22);
    expect(mutated.fogOfWar).toBe(true);
    expect(mutated.visionRadius).toBe(1);
  });
});
