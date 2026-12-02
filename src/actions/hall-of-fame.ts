"use server";

import { prisma } from "@/lib/prisma";

export type HallOfFamePlayer = {
  userId: string;
  name: string;
  isPro: boolean;
  uniqueCleared: number;
  totalClears: number;
  worldRecords: number;
};

export type EndlessLegendRow = {
  id: string;
  userId: string;
  playerName: string;
  heroName: string;
  heroClass: string;
  depthReached: number;
  turnsTaken: number;
};

export async function getHallOfFameData() {
  const [progressRows, endlessRuns] = await Promise.all([
    prisma.gameProgress.findMany({
      where: { completedCount: { gt: 0 } },
      select: {
        userId: true,
        gameId: true,
        completedCount: true,
        bestTurns: true,
        user: { select: { name: true, isPro: true } },
      },
    }),
    prisma.runScore.findMany({
      where: { mode: "endless" },
      orderBy: [{ depthReached: "desc" }, { turnsTaken: "asc" }],
      take: 10,
      select: {
        id: true,
        userId: true,
        heroName: true,
        heroClass: true,
        depthReached: true,
        turnsTaken: true,
        user: { select: { name: true } },
      },
    }),
  ]);

  // Determine lowest bestTurns per dungeon for World Record crowns
  const bestByGame = new Map<string, number>();
  for (const row of progressRows) {
    if (row.bestTurns == null) continue;
    const cur = bestByGame.get(row.gameId);
    if (cur == null || row.bestTurns < cur) {
      bestByGame.set(row.gameId, row.bestTurns);
    }
  }

  // Aggregate stats per player
  const byUser = new Map<string, HallOfFamePlayer>();
  for (const row of progressRows) {
    const existing = byUser.get(row.userId) ?? {
      userId: row.userId,
      name: row.user.name ?? "Adventurer",
      isPro: row.user.isPro,
      uniqueCleared: 0,
      totalClears: 0,
      worldRecords: 0,
    };

    existing.uniqueCleared += 1;
    existing.totalClears += row.completedCount;

    const recordTurns = bestByGame.get(row.gameId);
    if (row.bestTurns != null && recordTurns != null && row.bestTurns === recordTurns) {
      existing.worldRecords += 1;
    }

    byUser.set(row.userId, existing);
  }

  const allPlayers = Array.from(byUser.values());

  const masterExplorers = [...allPlayers]
    .sort((a, b) => b.uniqueCleared - a.uniqueCleared || b.totalClears - a.totalClears)
    .slice(0, 10);

  const recordHolders = [...allPlayers]
    .filter((p) => p.worldRecords > 0)
    .sort((a, b) => b.worldRecords - a.worldRecords || b.uniqueCleared - a.uniqueCleared)
    .slice(0, 10);

  const endlessLegends: EndlessLegendRow[] = endlessRuns.map((r) => ({
    id: r.id,
    userId: r.userId,
    playerName: r.user.name ?? "Adventurer",
    heroName: r.heroName,
    heroClass: r.heroClass,
    depthReached: r.depthReached,
    turnsTaken: r.turnsTaken,
  }));

  return { masterExplorers, recordHolders, endlessLegends };
}
