import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ArcadeBrowser, type ArcadeGameItem } from "@/components/arcade/ArcadeBrowser";

async function GameFeed() {
  await connection();
  const session = await auth();
  const userId = session?.user?.id;

  const [games, follows, progressRows] = await Promise.all([
    prisma.game.findMany({
      where: { isPublic: true },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true, isPro: true } },
        _count: { select: { upvotes: true, comments: true } },
      },
    }),
    userId
      ? prisma.follow.findMany({
          where: { followerId: userId },
          select: { followingId: true },
        })
      : Promise.resolve([]),
    userId
      ? prisma.gameProgress.findMany({
          where: { userId },
          select: { gameId: true, completedCount: true, bestTurns: true },
        })
      : Promise.resolve([]),
  ]);

  const progressMap = new Map(progressRows.map((p) => [p.gameId, p]));

  const items: ArcadeGameItem[] = games.map((game) => {
    const prog = progressMap.get(game.id);
    return {
      id: game.id,
      title: game.title,
      description: game.description,
      difficulty: game.difficulty,
      theme: game.floorCount > 1 ? "multi" : "single",
      playCount: game.playCount,
      upvotes: game._count.upvotes,
      comments: game._count.comments,
      authorId: game.author.id,
      authorName: game.author.name ?? "Anonymous Creator",
      authorIsPro: game.author.isPro,
      hasPlayed: Boolean(prog),
      hasCompleted: Boolean(prog && prog.completedCount > 0),
      bestTurns: prog?.bestTurns ?? null,
    };
  });

  return (
    <ArcadeBrowser
      games={items}
      isLoggedIn={Boolean(userId)}
      followedAuthorIds={follows.map((f) => f.followingId)}
    />
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <section className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">2D Web RPG Arcade</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Play community-built dungeons, descend the Endless Abyss, or craft your own RPG in Visual Studio.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/endless"
            className="rounded-xl border border-amber-700/60 bg-amber-950/60 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-900/60"
          >
            ♾️ Endless Mode
          </Link>
          <Link
            href="/studio"
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            + Create Dungeon
          </Link>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-52 animate-pulse rounded-xl bg-zinc-900" />
            ))}
          </div>
        }
      >
        <GameFeed />
      </Suspense>
    </main>
  );
}
