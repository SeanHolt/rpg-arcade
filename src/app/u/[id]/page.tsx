import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getUserTrophies } from "@/actions/achievements";
import { TrophyCabinetCard } from "@/components/profile/TrophyCabinetCard";

type PublicProfileProps = { params: Promise<{ id: string }> };

async function PublicProfileLoader({ params }: PublicProfileProps) {
  await connection();
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      isPro: true,
      createdAt: true,
      games: {
        where: { isPublic: true },
        orderBy: { playCount: "desc" },
        select: { id: true, title: true, difficulty: true, playCount: true },
      },
    },
  });

  if (!user) notFound();

  const trophies = await getUserTrophies(user.id);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-zinc-100">
            {user.name ?? "Anonymous Adventurer"}
          </h1>
          {user.isPro && (
            <span className="rounded-full border border-amber-500/60 bg-amber-950/50 px-3 py-0.5 text-xs font-bold text-amber-300">
              👑 CREATOR PRO
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Member since {user.createdAt.toLocaleDateString()} • {user.games.length} Public Dungeon(s)
        </p>
      </div>

      <TrophyCabinetCard trophies={trophies} />

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-zinc-100">🏰 Published Dungeons</h2>
        {user.games.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-xs text-zinc-400">
            No public dungeons published yet.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {user.games.map((g) => (
              <Link
                key={g.id}
                href={`/play/${g.id}`}
                className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 transition hover:border-emerald-500/60"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-zinc-100">{g.title}</h3>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                    {g.difficulty}
                  </span>
                </div>
                <p className="mt-2 text-xs text-zinc-400">▶ {g.playCount} plays</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function PublicUserProfilePage({ params }: PublicProfileProps) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-zinc-900" />}>
        <PublicProfileLoader params={params} />
      </Suspense>
    </main>
  );
}
