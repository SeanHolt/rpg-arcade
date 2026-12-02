import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { FeatureDisabledBanner } from "@/components/game/FeatureDisabledBanner";
import { getHallOfFameData } from "@/actions/hall-of-fame";

async function HallOfFameLoader() {
  await connection();
  if (!(await isFeatureEnabled("leaderboards_enabled"))) {
    return <FeatureDisabledBanner featureName="Global Leaderboards" />;
  }

  const { masterExplorers, recordHolders, endlessLegends } = await getHallOfFameData();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6">
        <h1 className="text-2xl font-bold text-amber-300">🏆 Arcade Hall of Fame</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Global rankings across all community dungeons, speedrun turn records, and Endless Abyss depths.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 1. Master Explorers */}
        <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
            🏰 Master Explorers
          </h2>
          <p className="text-xs text-zinc-400">Most unique dungeons cleared</p>

          {masterExplorers.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-500">No clears recorded yet.</p>
          ) : (
            <ol className="space-y-2 text-xs">
              {masterExplorers.map((p, idx) => (
                <li
                  key={p.userId}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zinc-400">#{idx + 1}</span>
                    <Link
                      href={`/creator/${p.userId}`}
                      className="font-semibold text-zinc-100 hover:text-emerald-400"
                    >
                      {p.name}
                    </Link>
                    {p.isPro && (
                      <span className="rounded bg-amber-500/20 px-1 py-0.5 text-[10px] font-bold text-amber-300">
                        PRO
                      </span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-emerald-300">
                    {p.uniqueCleared} cleared
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* 2. World Record Holders */}
        <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300">
            ⚡ Turn Record Crowns
          </h2>
          <p className="text-xs text-zinc-400">Most #1 lowest-turn dungeon records</p>

          {recordHolders.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-500">No speedrun records set yet.</p>
          ) : (
            <ol className="space-y-2 text-xs">
              {recordHolders.map((p, idx) => (
                <li
                  key={p.userId}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zinc-400">#{idx + 1}</span>
                    <Link
                      href={`/creator/${p.userId}`}
                      className="font-semibold text-zinc-100 hover:text-amber-300"
                    >
                      {p.name}
                    </Link>
                  </div>
                  <span className="font-mono font-bold text-amber-300">
                    👑 {p.worldRecords} {p.worldRecords === 1 ? "record" : "records"}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* 3. Endless Abyss Legends */}
        <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300">
            ♾️ Endless Abyss Legends
          </h2>
          <p className="text-xs text-zinc-400">Deepest Endless floors conquered</p>

          {endlessLegends.length === 0 ? (
            <p className="py-6 text-center text-xs text-zinc-500">No Endless runs yet.</p>
          ) : (
            <ol className="space-y-2 text-xs">
              {endlessLegends.map((r, idx) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5"
                >
                  <div>
                    <span className="mr-2 font-mono font-bold text-zinc-400">#{idx + 1}</span>
                    <Link
                      href={`/creator/${r.userId}`}
                      className="font-semibold text-zinc-100 hover:text-purple-300"
                    >
                      {r.playerName}
                    </Link>
                    <div className="pl-6 text-[11px] text-zinc-500">
                      {r.heroName} ({r.heroClass})
                    </div>
                  </div>
                  <span className="font-mono font-bold text-purple-300">
                    Depth {r.depthReached} ({r.turnsTaken}t)
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

export default function LeaderboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-zinc-900" />}>
        <HallOfFameLoader />
      </Suspense>
    </main>
  );
}
