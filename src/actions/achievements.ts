"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ACHIEVEMENT_DEFS, type AchievementKey } from "@/lib/rpg/achievements-defs";

export type UserTrophyStatus = {
  key: AchievementKey;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAtLabel?: string;
};

export async function evaluateAndAwardAchievements(context?: {
  turnsTaken?: number;
  isEndless?: boolean;
  endlessDepth?: number;
  solvedRiddleCount?: number;
  publishedGame?: boolean;
}): Promise<{ newlyUnlockedTitles: string[] }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { newlyUnlockedTitles: [] };

  const [user, existing, totalWins, publishedCount] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { isPro: true } }),
    prisma.userAchievement.findMany({
      where: { userId },
      select: { achievementKey: true },
    }),
    prisma.runScore.count({ where: { userId } }),
    prisma.game.count({ where: { authorId: userId, isPublic: true } }),
  ]);

  const owned = new Set(existing.map((e) => e.achievementKey));
  const toGrant: AchievementKey[] = [];

  const queueGrant = (key: AchievementKey) => {
    if (!owned.has(key) && !toGrant.includes(key)) {
      toGrant.push(key);
    }
  };

  if (totalWins >= 1 || context?.turnsTaken !== undefined) queueGrant("first_blood");
  if (totalWins >= 5) queueGrant("veteran_adventurer");
  if (!context?.isEndless && context?.turnsTaken && context.turnsTaken <= 25) {
    queueGrant("speedrunner");
  }
  if ((context?.solvedRiddleCount ?? 0) >= 1) queueGrant("riddle_master");
  if (context?.isEndless && (context?.endlessDepth ?? 1) >= 5) {
    queueGrant("endless_survivor");
  }
  if (context?.isEndless && (context?.endlessDepth ?? 1) >= 10) {
    queueGrant("abyss_walker");
  }
  if (publishedCount >= 1 || context?.publishedGame) queueGrant("architect");
  if (user?.isPro) queueGrant("pro_patron");

  if (toGrant.length === 0) return { newlyUnlockedTitles: [] };

  for (const achievementKey of toGrant) {
    await prisma.userAchievement.upsert({
      where: { userId_achievementKey: { userId, achievementKey } },
      update: {},
      create: { userId, achievementKey },
    });
  }

  const newlyUnlockedTitles = toGrant
    .map((k) => ACHIEVEMENT_DEFS.find((d) => d.key === k)?.title)
    .filter((t): t is string => Boolean(t));

  return { newlyUnlockedTitles };
}

export async function getUserTrophies(userId: string): Promise<UserTrophyStatus[]> {
  const rows = await prisma.userAchievement.findMany({
    where: { userId },
    select: { achievementKey: true, unlockedAt: true },
  });

  const unlockedMap = new Map(
    rows.map((r) => [r.achievementKey, r.unlockedAt.toLocaleDateString()])
  );

  return ACHIEVEMENT_DEFS.map((def) => ({
    key: def.key,
    icon: def.icon,
    title: def.title,
    description: def.description,
    unlocked: unlockedMap.has(def.key),
    unlockedAtLabel: unlockedMap.get(def.key),
  }));
}
