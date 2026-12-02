"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function recordGameStarted(gameId: string) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !gameId) return;

  await prisma.gameProgress.upsert({
    where: { userId_gameId: { userId, gameId } },
    update: {
      playedCount: { increment: 1 },
      lastPlayedAt: new Date(),
    },
    create: {
      userId,
      gameId,
      playedCount: 1,
      completedCount: 0,
    },
  });
}

export async function recordGameCompleted(gameId: string, turnsTaken: number) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !gameId) return;

  const safeTurns = Math.max(1, Math.floor(turnsTaken));
  const existing = await prisma.gameProgress.findUnique({
    where: { userId_gameId: { userId, gameId } },
    select: { bestTurns: true },
  });

  const nextBest =
    existing?.bestTurns != null ? Math.min(existing.bestTurns, safeTurns) : safeTurns;

  await prisma.gameProgress.upsert({
    where: { userId_gameId: { userId, gameId } },
    update: {
      completedCount: { increment: 1 },
      bestTurns: nextBest,
      lastPlayedAt: new Date(),
    },
    create: {
      userId,
      gameId,
      playedCount: 1,
      completedCount: 1,
      bestTurns: safeTurns,
    },
  });

  revalidatePath("/");
}
