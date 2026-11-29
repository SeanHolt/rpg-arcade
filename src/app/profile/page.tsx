import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { evaluateAndAwardAchievements, getUserTrophies } from "@/actions/achievements";
import { TrophyCabinetCard } from "@/components/profile/TrophyCabinetCard";

async function ProfileLoader() {
  await connection();
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  await evaluateAndAwardAchievements();

  const [user, trophies, gamesCount, winsCount, bestEndless] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, coins: true, isPro: true, createdAt: true },
    }),
    getUserTrophies(userId),
    prisma.game.count({ where: { authorId: userId } }),
    prisma.runScore.count({ where: { userId } }),
    prisma.runScore.findFirst({
      where: { userId, mode: "endless" },
      orderBy: [{ depthReached: "desc" }, { turnsTaken: "asc" }],
      select: { depthReached: true, turnsTaken: true },
    }),
  ]);

  if (!user) redirect("/login");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-zinc-100">
              {user.name ?? "Adventurer"}
            </h1>
            {user.isPro && (
              <span className="rounded-full border border-amber-500/60 bg-amber-950/50 px-3 py-0.5 text-xs font-bold text-amber-300">
                👑 CREATOR PRO
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Joined {user.createdAt.toLocaleDateString()} • 🪙 {user.coins} Arcade Coins
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <Link
            href={`/u/${userId}`}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 font-semibold text-zinc-200 hover:bg-zinc-800"
          >
            View Public Profile
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500"
          >
            Creator Dashboard
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="text-xs text-zinc-400">Dungeons Built</div>
          <div className="mt-1 text-2xl font-bold text-zinc-100">{gamesCount}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="text-xs text-zinc-400">Victorious Runs</div>
          <div className="mt-1 text-2xl font-bold text-emerald-400">{winsCount}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="text-xs text-zinc-400">Deepest Endless Run</div>
          <div className="mt-1 text-2xl font-bold text-amber-300">
            {bestEndless ? `Depth ${bestEndless.depthReached}` : "—"}
          </div>
        </div>
      </div>

      <TrophyCabinetCard trophies={trophies} />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-zinc-900" />}>
        <ProfileLoader />
      </Suspense>
    </main>
  );
}
