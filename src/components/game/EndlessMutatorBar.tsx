"use client";

import {
  ENDLESS_MUTATORS,
  generateRandomSeedCode,
  type EndlessMutatorId,
} from "@/lib/rpg/endless-mutators";

type Props = {
  seed: string;
  onChangeSeed: (seed: string) => void;
  activeMutators: EndlessMutatorId[];
  onToggleMutator: (id: EndlessMutatorId) => void;
  isPro?: boolean;
};

export function EndlessMutatorBar({
  seed,
  onChangeSeed,
  activeMutators,
  onToggleMutator,
  isPro = false,
}: Props) {
  return (
    <section className="mx-auto mb-6 max-w-3xl space-y-4 rounded-2xl border border-amber-700/50 bg-zinc-900/90 p-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-amber-300">
            🎲 Endless Seed &amp; Mutator Challenges
          </h2>
          <p className="text-zinc-400">
            {isPro
              ? "👑 Creator Pro Unlocked: Enter any custom seed code and stack multiple mutators!"
              : "Free players can roll random seeds and activate 1 challenge mutator (Creator Pro unlocks custom seeds & stacking)."}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            maxLength={20}
            readOnly={!isPro}
            value={seed}
            onChange={(e) => onChangeSeed(e.target.value.toUpperCase())}
            placeholder="ABYSS-XXXXX"
            className="w-36 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 font-mono font-bold text-amber-200 focus:border-amber-500 focus:outline-none read-only:opacity-80"
          />
          <button
            type="button"
            onClick={() => onChangeSeed(generateRandomSeedCode())}
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 font-semibold text-zinc-200 hover:bg-zinc-800"
          >
            🔄 Reroll
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {ENDLESS_MUTATORS.map((m) => {
          const active = activeMutators.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onToggleMutator(m.id)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-amber-400 bg-amber-950/50 text-amber-100"
                  : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              <div className="font-bold">
                {m.icon} {m.label}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                {m.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
