"use client";

import type { RpgBlueprint, RpgFloor } from "@/lib/rpg/schema";
import type { FeatureFlagsMap } from "@/lib/feature-flag-defs";
import { useGameStore } from "@/store/useGameStore";
import { SoundToggleButton } from "./SoundToggleButton";
import { SaveProgressButton } from "./SaveRunControls";

type Props = {
    gameId?: string;
    isEndless?: boolean;
    isLoggedIn?: boolean;
    flags?: FeatureFlagsMap;
    authorName: string;
    liveBlueprint: RpgBlueprint;
    currentFloor: RpgFloor;
    ghostHolderName?: string;
    showGhost?: boolean;
    onOpenLegend: () => void;
    onOpenHelp: () => void;
    onToggleGhost?: () => void;
};

export function GameHudHeader({
    gameId,
    isEndless,
    isLoggedIn,
    flags,
    authorName,
    liveBlueprint,
    currentFloor,
    ghostHolderName,
    showGhost,
    onOpenLegend,
    onOpenHelp,
    onToggleGhost,
}: Props) {
    const {
        status,
        endlessDepth,
        currentFloorId,
        player,
        enemiesByFloor,
        usedShrines,
        openedChests,
        exploredTiles,
        turnsTaken,
        brokenWalls,
        potions,
        gearBag,
        activeQuests,
        completedQuestIds,
        logs,
        blockPositions,
        pulledLevers,
        solvedRiddleIds,
        resetGame,
    } = useGameStore();

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/80 p-5">
            <div>
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-zinc-100">{liveBlueprint.title}</h1>
                    <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300">
                        {liveBlueprint.difficulty}
                    </span>
                </div>
                <p className="mt-1 text-sm text-zinc-400">
                    Created by <span className="text-zinc-200">{authorName}</span> • Floor:{" "}
                    <span className="font-semibold text-emerald-400">{currentFloor.name}</span> • Turns:{" "}
                    <span className="font-mono font-semibold text-zinc-200">{turnsTaken}</span>
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <SoundToggleButton />
                {ghostHolderName && onToggleGhost && (
                    <button
                        type="button"
                        onClick={onToggleGhost}
                        title={`Race against #1 Record Holder: ${ghostHolderName}`}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${showGhost
                                ? "border-purple-500 bg-purple-950/60 text-purple-200"
                                : "border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                            }`}
                    >
                        👻 Ghost ({ghostHolderName}): {showGhost ? "ON" : "OFF"}
                    </button>
                )}
                <button
                    type="button"
                    onClick={onOpenLegend}
                    className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                >
                    🗺️ Map Legend
                </button>
                <button
                    type="button"
                    onClick={onOpenHelp}
                    className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                >
                    ❓ Guide (?)
                </button>
                {(gameId || isEndless) && flags?.mid_run_saves && status === "playing" && player && (
                    <SaveProgressButton
                        gameId={gameId}
                        isEndless={isEndless}
                        isLoggedIn={isLoggedIn}
                        floorName={currentFloor.name}
                        getSnapshot={() => ({
                            blueprint: isEndless ? liveBlueprint : undefined,
                            endlessDepth: isEndless ? endlessDepth : undefined,
                            currentFloorId,
                            player,
                            enemiesByFloor,
                            usedShrines,
                            openedChests,
                            exploredTiles,
                            turnsTaken,
                            brokenWalls,
                            potions,
                            gearBag,
                            activeQuests,
                            completedQuestIds,
                            logs,
                            blockPositions,
                            pulledLevers,
                            solvedRiddleIds,
                        })}
                    />
                )}
                <button
                    type="button"
                    onClick={resetGame}
                    className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
                >
                    ↻ Change Hero / Restart
                </button>
            </div>
        </div>
    );
}
