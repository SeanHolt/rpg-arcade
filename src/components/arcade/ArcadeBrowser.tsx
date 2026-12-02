"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export type ArcadeGameItem = {
    id: string;
    title: string;
    description: string;
    difficulty: string;
    theme: string;
    playCount: number;
    upvotes: number;
    comments: number;
    authorId: string;
    authorName: string;
    authorIsPro: boolean;
    hasPlayed?: boolean;
    hasCompleted?: boolean;
    bestTurns?: number | null;
};

type Props = {
    games: ArcadeGameItem[];
    isLoggedIn?: boolean;
    followedAuthorIds?: string[];
};

const DIFFICULTIES = ["All", "Easy", "Normal", "Hard"] as const;
const THEMES = [
    { id: "all", label: "All Campaigns" },
    { id: "single", label: "🏰 Single Floor" },
    { id: "multi", label: "🗺️ Multi-Floor" },
] as const;

type ProgressFilter = "all" | "unplayed" | "played" | "completed";

export function ArcadeBrowser({
    games,
    isLoggedIn = false,
    followedAuthorIds = [],
}: Props) {
    const [query, setQuery] = useState("");
    const [difficulty, setDifficulty] = useState<string>("All");
    const [themeFilter, setThemeFilter] = useState<string>("all");
    const [progressFilter, setProgressFilter] = useState<ProgressFilter>("all");
    const [followingOnly, setFollowingOnly] = useState(false);

    const trendingTop = useMemo(
        () =>
            [...games]
                .filter((g) => g.playCount > 0)
                .sort((a, b) => b.playCount - a.playCount)
                .slice(0, 3),
        [games]
    );

    const filteredGames = useMemo(() => {
        const q = query.trim().toLowerCase();
        return games.filter((g) => {
            if (difficulty !== "All" && g.difficulty !== difficulty) return false;
            if (themeFilter !== "all" && g.theme !== themeFilter) return false;
            if (followingOnly && !followedAuthorIds.includes(g.authorId)) return false;
            if (progressFilter === "unplayed" && g.hasPlayed) return false;
            if (progressFilter === "played" && !g.hasPlayed) return false;
            if (progressFilter === "completed" && !g.hasCompleted) return false;
            if (!q) return true;
            return (
                g.title.toLowerCase().includes(q) ||
                g.description.toLowerCase().includes(q) ||
                g.authorName.toLowerCase().includes(q)
            );
        });
    }, [
        games,
        query,
        difficulty,
        themeFilter,
        progressFilter,
        followingOnly,
        followedAuthorIds,
    ]);

    return (
        <div className="space-y-8">
            {/* Trending Spotlight */}
            {trendingTop.length > 0 && (
                <section className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-amber-300">🔥 Trending in the Arcade</h2>
                        <span className="text-xs text-zinc-400">Most Played Community Dungeons</span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        {trendingTop.map((g, idx) => (
                            <Link
                                key={g.id}
                                href={`/play/${g.id}`}
                                className="flex flex-col justify-between rounded-2xl border border-amber-600/40 bg-linear-to-br from-amber-950/30 via-zinc-900 to-zinc-950 p-5 transition hover:border-amber-400"
                            >
                                <div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-amber-300">
                                            #{idx + 1} Trending • ▶ {g.playCount} plays
                                        </span>
                                        <span className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-300">
                                            {g.difficulty}
                                        </span>
                                    </div>
                                    <h3 className="mt-2 text-base font-bold text-zinc-100">{g.title}</h3>
                                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{g.description}</p>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
                                    <span>
                                        By <strong className="text-zinc-200">{g.authorName}</strong>
                                        {g.authorIsPro && (
                                            <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                                👑 PRO
                                            </span>
                                        )}
                                    </span>
                                    <span className="font-semibold text-emerald-400">Play →</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Search & Filter Toolbar */}
            <section className="space-y-4">
                <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search dungeons, descriptions, or creators..."
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none sm:max-w-xs"
                        />

                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            {DIFFICULTIES.map((diff) => (
                                <button
                                    key={diff}
                                    type="button"
                                    onClick={() => setDifficulty(diff)}
                                    className={`rounded-lg px-2.5 py-1.5 font-semibold transition ${difficulty === diff
                                            ? "bg-emerald-600 text-white"
                                            : "border border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                                        }`}
                                >
                                    {diff}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            {THEMES.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setThemeFilter(t.id)}
                                    className={`rounded-lg px-2.5 py-1.5 font-medium transition ${themeFilter === t.id
                                            ? "border border-emerald-500 bg-emerald-950/60 text-emerald-200"
                                            : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                                        }`}
                                >
                                    {t.label}
                                </button>
                            ))}

                            {followedAuthorIds.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setFollowingOnly((v) => !v)}
                                    className={`rounded-lg px-2.5 py-1.5 font-semibold transition ${followingOnly
                                            ? "border border-purple-500 bg-purple-950/60 text-purple-200"
                                            : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                                        }`}
                                >
                                    ★ Following ({followedAuthorIds.length})
                                </button>
                            )}
                        </div>
                    </div>

                    {isLoggedIn && (
                        <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-800/80 pt-3 text-xs">
                            <span className="mr-1 text-zinc-400">My Progress:</span>
                            {(
                                [
                                    { id: "all", label: "All Dungeons" },
                                    { id: "unplayed", label: "🆕 Unplayed" },
                                    { id: "played", label: "🕹️ Played" },
                                    { id: "completed", label: "🏆 Completed" },
                                ] as const
                            ).map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setProgressFilter(tab.id)}
                                    className={`rounded-lg px-2.5 py-1 font-semibold transition ${progressFilter === tab.id
                                            ? "border border-cyan-500 bg-cyan-950/60 text-cyan-200"
                                            : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Filtered Results Grid */}
                {filteredGames.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-400">
                        No dungeons match your active filters. Try clearing the search or switching filters!
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredGames.map((g) => (
                            <article
                                key={g.id}
                                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 transition hover:border-emerald-500/60"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <h2 className="text-base font-bold text-zinc-100">{g.title}</h2>
                                        <span className="shrink-0 rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300">
                                            {g.difficulty}
                                        </span>
                                    </div>

                                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                                        <span>
                                            By{" "}
                                            <Link
                                                href={`/creator/${g.authorId}`}
                                                className="font-medium text-zinc-200 hover:text-emerald-400 hover:underline"
                                            >
                                                {g.authorName}
                                            </Link>
                                        </span>
                                        {g.authorIsPro && (
                                            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                                👑 PRO
                                            </span>
                                        )}
                                        {g.hasCompleted ? (
                                            <span
                                                title={g.bestTurns ? `Best clear: ${g.bestTurns} turns` : "Completed"}
                                                className="rounded border border-emerald-700/60 bg-emerald-950/50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300"
                                            >
                                                🏆 Cleared{g.bestTurns ? ` (${g.bestTurns}t)` : ""}
                                            </span>
                                        ) : g.hasPlayed ? (
                                            <span className="rounded border border-cyan-700/60 bg-cyan-950/50 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                                                🕹️ Played
                                            </span>
                                        ) : null}
                                    </div>

                                    <p className="mt-3 line-clamp-2 text-xs text-zinc-400">{g.description}</p>
                                </div>

                                <div className="mt-5 border-t border-zinc-800 pt-3">
                                    <div className="mb-3 flex justify-between text-xs text-zinc-500">
                                        <span>
                                            ▲ {g.upvotes} • 💬 {g.comments}
                                        </span>
                                        <span>{g.playCount} plays</span>
                                    </div>

                                    <Link
                                        href={`/play/${g.id}`}
                                        className="block w-full rounded-lg bg-emerald-600 py-2 text-center text-xs font-semibold text-white hover:bg-emerald-500"
                                    >
                                        {g.hasCompleted ? "Play Again" : "Play Dungeon"}
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}