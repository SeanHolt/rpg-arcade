"use server";

import { prisma } from "@/lib/prisma";
import { parseGhostFrames, type GhostReplayData } from "@/lib/rpg/ghost-replay";

export async function getFastestGhostReplay(
  gameId: string
): Promise<GhostReplayData | null> {
  const best = await prisma.runScore.findFirst({
    where: {
      gameId,
      mode: "dungeon",
      replayJson: { not: null },
    },
    orderBy: [{ turnsTaken: "asc" }, { createdAt: "asc" }],
    include: {
      user: { select: { name: true } },
    },
  });

  if (!best?.replayJson) return null;
  const frames = parseGhostFrames(best.replayJson);
  if (frames.length === 0) return null;

  return {
    holderName: best.user.name ?? best.heroName,
    heroClass: best.heroClass,
    turnsTaken: best.turnsTaken,
    frames,
  };
}
