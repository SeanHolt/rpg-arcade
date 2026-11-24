import type { RpgBlueprint } from "./schema";

export type ValidationFinding = {
  level: "pass" | "warning" | "error";
  message: string;
};

export type ValidationReport = {
  score: "Ready to Publish" | "Needs Attention" | "Broken Pathing";
  findings: ValidationFinding[];
};

export function validateDungeonBlueprint(blueprint: RpgBlueprint): ValidationReport {
  const findings: ValidationFinding[] = [];
  const startFloor = blueprint.floors.find((f) => f.id === blueprint.player.startFloorId);

  if (!startFloor) {
    return {
      score: "Broken Pathing",
      findings: [{ level: "error", message: "Player starting floor ID does not exist." }],
    };
  }

  const startTile = startFloor.grid.at(blueprint.player.startY)?.at(blueprint.player.startX);
  if (!startTile || startTile === "#") {
    findings.push({
      level: "error",
      message: `Hero spawn (${blueprint.player.startX}, ${blueprint.player.startY}) is inside a solid wall!`,
    });
  } else {
    findings.push({
      level: "pass",
      message: `Hero spawn on "${startFloor.name}" (${blueprint.player.startX}, ${blueprint.player.startY}) is valid.`,
    });
  }

  // BFS Reachability per floor (starting from hero spawn on startFloor, or stairway arrival on upper floors)
  const floorEntryPoints = new Map<string, { x: number; y: number }[]>();
  floorEntryPoints.set(startFloor.id, [
    { x: blueprint.player.startX, y: blueprint.player.startY },
  ]);

  blueprint.floors.forEach((f) => {
    (f.stairways ?? []).forEach((st) => {
      const list = floorEntryPoints.get(st.toFloorId) ?? [];
      list.push({ x: st.to.x, y: st.to.y });
      floorEntryPoints.set(st.toFloorId, list);
    });
  });

  let totalEnemies = 0;
  let totalChests = 0;

  for (const floor of blueprint.floors) {
    const entries = floorEntryPoints.get(floor.id) ?? [];
    if (entries.length === 0) {
      findings.push({
        level: "error",
        message: `Floor "${floor.name}" has no stairway leading to it—players can never reach it!`,
      });
      continue;
    }

    const visited = new Set<string>();
    const queue: { x: number; y: number }[] = [];

    entries.forEach((pt) => {
      const k = `${pt.x},${pt.y}`;
      if (!visited.has(k)) {
        visited.add(k);
        queue.push(pt);
      }
    });

    const secretSet = new Set((floor.secretWalls ?? []).map((sw) => `${sw.x},${sw.y}`));
    const gateByCoord = new Map((floor.puzzleGates ?? []).map((g) => [`${g.x},${g.y}`, g]));
    const portalByCoord = new Map((floor.portals ?? []).map((p) => [`${p.x},${p.y}`, p]));

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const portal = portalByCoord.get(`${cur.x},${cur.y}`);
      if (portal) {
        const pk = `${portal.targetX},${portal.targetY}`;
        if (!visited.has(pk)) {
          visited.add(pk);
          queue.push({ x: portal.targetX, y: portal.targetY });
        }
      }

      const dirs = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ];
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        const nk = `${nx},${ny}`;
        if (visited.has(nk)) continue;

        const tile = floor.grid.at(ny)?.at(nx);
        if (!tile) continue;

        if (tile === "#" && !secretSet.has(nk)) continue;

        const gate = gateByCoord.get(nk);
        if (gate) {
          const hasTrigger =
            (floor.pressurePlates ?? []).some((pl) => pl.gateId === gate.id) ||
            (floor.levers ?? []).some((lv) => lv.gateId === gate.id);
          if (!hasTrigger) {
            findings.push({
              level: "error",
              message: `Gate "${gate.label}" on "${floor.name}" (${nx}, ${ny}) has no Pressure Plate or Lever linked to it!`,
            });
            continue;
          }
        }

        visited.add(nk);
        queue.push({ x: nx, y: ny });
      }
    }

    // Verify all enemies, chests, NPCs, and stairways on this floor are reachable
    floor.enemies.forEach((e) => {
      totalEnemies += 1;
      if (!visited.has(`${e.x},${e.y}`)) {
        findings.push({
          level: "error",
          message: `Enemy "${e.name}" on "${floor.name}" (${e.x}, ${e.y}) is walled off and unreachable!`,
        });
      }
      const minHeroAtk = Math.max(
        blueprint.player.atk,
        ...(blueprint.classes ?? []).map((c) => c.atk)
      );
      if (e.def >= minHeroAtk + 6) {
        findings.push({
          level: "warning",
          message: `"${e.name}" has ${e.def} DEF vs. starting ${minHeroAtk} ATK—ensure enough XP/gear precedes this fight.`,
        });
      }
    });

    (floor.chests ?? []).forEach((c) => {
      totalChests += 1;
      if (!visited.has(`${c.x},${c.y}`)) {
        findings.push({
          level: "error",
          message: `Chest at (${c.x}, ${c.y}) on "${floor.name}" is unreachable!`,
        });
      }
    });

    (floor.stairways ?? []).forEach((st) => {
      if (!visited.has(`${st.from.x},${st.from.y}`)) {
        findings.push({
          level: "error",
          message: `Stairway at (${st.from.x}, ${st.from.y}) on "${floor.name}" is unreachable!`,
        });
      }
    });
  }

  if (totalEnemies === 0 && totalChests === 0) {
    findings.push({
      level: "warning",
      message: "Dungeon has 0 enemies and 0 chests—players will win immediately on turn 1.",
    });
  } else {
    findings.push({
      level: "pass",
      message: `All ${totalEnemies} enemies and ${totalChests} chests verified across ${blueprint.floors.length} floor(s).`,
    });
  }

  const hasError = findings.some((f) => f.level === "error");
  const hasWarning = findings.some((f) => f.level === "warning");

  return {
    score: hasError
      ? "Broken Pathing"
      : hasWarning
        ? "Needs Attention"
        : "Ready to Publish",
    findings,
  };
}
