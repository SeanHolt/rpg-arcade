"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { LeaderboardRow } from "./leaderboards";

function getUtcDayBounds(offsetDays = 0) {
  const now = new Date();
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays, 0, 0, 0)
  );
  const end = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays + 1, 0, 0, 0)
  );
  return { start, end };
}

export async function submitDailyScore(input: {
  heroName: string;
  heroClass: string;
  heroLevel: number;
  turnsTaken: number;
}) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { saved: false };

  const { start, end } = getUtcDayBounds(0);
  const existingToday = await prisma.runScore.findFirst({
    where: {
      userId,
      mode: "daily",
      createdAt: { gte: start, lt: end },
    },
    select: { id: true, turnsTaken: true },
  });

  const safeTurns = Math.max(1, Math.floor(input.turnsTaken));

  if (existingToday) {
    if (safeTurns < existingToday.turnsTaken) {
      await prisma.runScore.update({
        where: { id: existingToday.id },
        data: {
          turnsTaken: safeTurns,
          heroName: input.heroName.slice(0, 32),
          heroClass: input.heroClass.slice(0, 32),
          heroLevel: input.heroLevel,
        },
      });
    }
  } else {
    await prisma.runScore.create({
      data: {
        userId,
        mode: "daily",
        heroName: input.heroName.slice(0, 32),
        heroClass: input.heroClass.slice(0, 32),
        heroLevel: input.heroLevel,
        turnsTaken: safeTurns,
        depthReached: 1,
      },
    });
  }

  revalidatePath("/daily");
  return { saved: true };
}

export async function getTodayDailyLeaderboard(): Promise<LeaderboardRow[]> {
  const { start, end } = getUtcDayBounds(0);
  const rows = await prisma.runScore.findMany({
    where: {
      mode: "daily",
      createdAt: { gte: start, lt: end },
    },
    orderBy: [{ turnsTaken: "asc" }, { createdAt: "asc" }],
    take: 10,
    include: { user: { select: { name: true, isPro: true } } },
  });

  return rows.map((r) => ({
    id: r.id,
    playerName: r.user.name ?? "Anonymous",
    isPro: r.user.isPro,
    heroName: r.heroName,
    heroClass: r.heroClass,
    heroLevel: r.heroLevel,
    turnsTaken: r.turnsTaken,
    depthReached: 1,
    createdAtLabel: r.createdAt.toLocaleDateString(),
  }));
}

export async function getUserDailyStreak(userId?: string): Promise<number> {
  if (!userId) return 0;

  const recentRuns = await prisma.runScore.findMany({
    where: { userId, mode: "daily" },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { createdAt: true },
  });

  if (recentRuns.length === 0) return 0;

  const daySet = new Set(
    recentRuns.map((r) => r.createdAt.toISOString().slice(0, 10))
  );

  let streak = 0;
  let offset = 0;
  // Allow streak to start today or yesterday if today's run isn't finished yet
  const todayKey = getUtcDayBounds(0).start.toISOString().slice(0, 10);
  if (!daySet.has(todayKey)) offset = -1;

  while (true) {
    const key = getUtcDayBounds(offset).start.toISOString().slice(0, 10);
    if (daySet.has(key)) {
      streak += 1;
      offset -= 1;
    } else {
      break;
    }
  }

  return streak;
}
