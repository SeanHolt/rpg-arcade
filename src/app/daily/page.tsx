import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getFeatureFlags } from "@/lib/feature-flags";
import { getTodayDateKey } from "@/lib/rpg/daily-generator";
import {
  getTodayDailyLeaderboard,
  getUserDailyStreak,
} from "@/actions/daily-challenge";
import { DailyClientShell } from "@/components/game/DailyClientShell";
import { LeaderboardCard } from "@/components/game/LeaderboardCard";

async function DailyLoader() {
  await connection();
  const session = await auth();
  const userId = session?.user?.id;
  const dateKey = getTodayDateKey();

  const [flags, user, leaderboard, streak] = await Promise.all([
    getFeatureFlags(),
    userId
      ? prisma.user.findUnique({ where: { id: userId }, select: { isPro: true, defaultHeroName: true } })
      : Promise.resolve(null),
    getTodayDailyLeaderboard(),
    getUserDailyStreak(userId),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-700/50 bg-zinc-900/90 p-5">
        <div>
          <h1 className="text-xl font-bold text-cyan-300">
            📅 Daily Seeded Dungeon ({dateKey})
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Everyone plays the exact same seeded dungeon today. Clear it in the fewest turns!
          </p>
        </div>

        <div className="rounded-xl border border-amber-600/50 bg-amber-950/40 px-4 py-2 text-xs font-bold text-amber-300">
          🔥 Your Daily Streak: {streak} {streak === 1 ? "Day" : "Days"}
        </div>
      </div>

      <DailyClientShell
        dateKey={dateKey}
        isLoggedIn={Boolean(userId)}
        isPro={Boolean(user?.isPro)}
        defaultHeroName={user?.defaultHeroName}
        flags={flags}
      />

      <LeaderboardCard
        title={`🏆 Today's Daily Leaderboard (${dateKey})`}
        rows={leaderboard}
      />
    </div>
  );
}

export default function DailyChallengePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-zinc-900" />}>
        <DailyLoader />
      </Suspense>
    </main>
  );
}
