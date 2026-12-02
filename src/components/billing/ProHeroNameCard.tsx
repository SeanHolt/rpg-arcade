"use client";

import { useState, useTransition } from "react";
import { updateDefaultHeroName } from "@/actions/pro-settings";

type Props = {
  isPro: boolean;
  initialHeroName?: string | null;
};

export function ProHeroNameCard({ isPro, initialHeroName }: Props) {
  const [heroName, setHeroName] = useState(initialHeroName ?? "");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    startTransition(async () => {
      const res = await updateDefaultHeroName(heroName);
      if (res.error) setStatusMsg(`❌ ${res.error}`);
      else setStatusMsg(res.savedName ? `✅ Default hero set to "${res.savedName}"` : "✅ Cleared default hero name.");
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-3 rounded-2xl border border-amber-700/50 bg-zinc-900/80 p-5 text-xs"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-amber-300">👑 Pro Custom Default Hero Name</h2>
          <p className="mt-0.5 text-zinc-400">
            Automatically pre-fills your preferred hero name across all Community, Daily, and Endless dungeons.
          </p>
        </div>
        {!isPro && (
          <span className="rounded-full border border-amber-600/50 bg-amber-950/50 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
            PRO PERK
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          maxLength={24}
          disabled={!isPro || isPending}
          value={heroName}
          onChange={(e) => setHeroName(e.target.value)}
          placeholder={isPro ? "e.g. Sir Reginald" : "Upgrade to Creator Pro to unlock"}
          className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!isPro || isPending}
          className="rounded-xl bg-amber-600 px-4 py-2 font-semibold text-white hover:bg-amber-500 disabled:opacity-45"
        >
          {isPending ? "Saving..." : "Save Hero Name"}
        </button>
      </div>

      {statusMsg && <p className="font-semibold text-emerald-300">{statusMsg}</p>}
    </form>
  );
}
