"use client";

type Props = {
  status: "victory" | "defeat";
  isEndless?: boolean;
  endlessDepth: number;
  turnsTaken: number;
  dungeonTitle: string;
  playerName: string;
  playerLevel: number;
  rewardMsg: string | null;
  onDescend: () => void;
  onReset: () => void;
};

export function RunOutcomeOverlay({
  status,
  isEndless,
  endlessDepth,
  turnsTaken,
  dungeonTitle,
  playerName,
  playerLevel,
  rewardMsg,
  onDescend,
  onReset,
}: Props) {
  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-start rounded-xl bg-zinc-950/90 px-6 pt-14 text-center backdrop-blur-sm">
      <div className="text-5xl">{status === "victory" ? "🏆" : "💀"}</div>
      <h2 className="mt-3 text-2xl font-bold text-zinc-100">
        {status === "victory"
          ? isEndless
            ? `Depth ${endlessDepth} Cleared!`
            : "Dungeon Conquered!"
          : "You Have Fallen"}
      </h2>
      <p className="mt-1 max-w-sm text-sm text-zinc-400">
        {status === "victory"
          ? isEndless
            ? `${playerName} defeated the guardian! Ready to descend deeper?`
            : `${playerName} defeated the boss of ${dungeonTitle} at Level ${playerLevel}!`
          : isEndless
            ? `${playerName} reached Depth ${endlessDepth} at Level ${playerLevel}. (Completed in ${turnsTaken} turns)`
            : `${playerName} fell in battle. Try a different class or heal at shrines!`}
      </p>

      {status === "victory" && rewardMsg && (
        <div className="mt-3 rounded-lg border border-amber-700/60 bg-amber-950/60 px-4 py-2 text-xs font-semibold text-amber-300">
          {rewardMsg}
        </div>
      )}

      <div className="mt-5 flex gap-3">
        {status === "victory" && isEndless && (
          <button
            type="button"
            onClick={onDescend}
            className="rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-500"
          >
            ⬇️ Descend to Depth {endlessDepth + 1}
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
        >
          {isEndless && status === "victory" ? "New Run" : "Play Again"}
        </button>
      </div>
    </div>
  );
}
