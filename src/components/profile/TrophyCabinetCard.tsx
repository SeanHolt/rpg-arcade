import type { UserTrophyStatus } from "@/actions/achievements";

type Props = {
  trophies: UserTrophyStatus[];
};

export function TrophyCabinetCard({ trophies }: Props) {
  const unlockedCount = trophies.filter((t) => t.unlocked).length;

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-zinc-100">🏆 Trophy Cabinet</h2>
        <span className="rounded-full border border-amber-600/50 bg-amber-950/40 px-3 py-1 text-xs font-semibold text-amber-300">
          {unlockedCount} / {trophies.length} Unlocked
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {trophies.map((t) => (
          <div
            key={t.key}
            className={`flex flex-col justify-between rounded-xl border p-4 transition ${
              t.unlocked
                ? "border-amber-500/50 bg-amber-950/20 text-zinc-100"
                : "border-zinc-800/80 bg-zinc-950/60 text-zinc-500 opacity-65"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-2xl">{t.unlocked ? t.icon : "🔒"}</span>
                {t.unlocked && t.unlockedAtLabel && (
                  <span className="text-[10px] text-amber-300/80">{t.unlockedAtLabel}</span>
                )}
              </div>
              <h3 className="mt-2 text-sm font-bold">{t.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{t.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
