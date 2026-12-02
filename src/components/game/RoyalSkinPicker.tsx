"use client";

import { useEffect, useState } from "react";
import {
  ROYAL_SKINS,
  renderRoyalSkinPng,
  type RoyalSkinId,
} from "@/lib/rpg/royal-skins";
import { SpriteDisplay } from "./SpriteDisplay";

type Props = {
  isPro: boolean;
  selectedSkin: RoyalSkinId;
  onSelect: (skin: RoyalSkinId) => void;
};

export function RoyalSkinPicker({ isPro, selectedSkin, onSelect }: Props) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);
  }, []);

  return (
    <div className="space-y-2.5 rounded-xl border border-amber-700/50 bg-amber-950/20 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-amber-300">
          👑 Royal Armory Skins &amp; Gold Footstep Aura
        </span>
        {!isPro && (
          <a
            href="/billing"
            className="rounded-lg border border-amber-500/60 bg-amber-950/60 px-2.5 py-1 font-semibold text-amber-200 hover:bg-amber-900/60"
          >
            Unlock with Creator Pro →
          </a>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-4">
        <button
          type="button"
          disabled={!isPro}
          onClick={() => onSelect("none")}
          className={`flex flex-col items-center justify-center rounded-lg border p-2.5 text-center transition ${
            selectedSkin === "none"
              ? "border-emerald-500 bg-zinc-900 text-zinc-100"
              : "border-zinc-800 bg-zinc-950 text-zinc-400"
          } disabled:opacity-50`}
        >
          <span className="text-base">🛡️</span>
          <span className="mt-1 font-semibold">Class Default</span>
        </button>

        {ROYAL_SKINS.map((skin) => {
          const active = isPro && selectedSkin === skin.id;
          const spriteSrc = hydrated ? renderRoyalSkinPng(skin.id) : skin.fallbackEmoji;
          return (
            <button
              key={skin.id}
              type="button"
              disabled={!isPro}
              onClick={() => onSelect(skin.id)}
              className={`flex flex-col items-center justify-center rounded-lg border p-2.5 text-center transition ${
                active
                  ? "border-amber-400 bg-amber-950/50 text-amber-100"
                  : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
              } disabled:opacity-50`}
            >
              <SpriteDisplay sprite={spriteSrc} sizeClass="h-7 w-7" />
              <span className="mt-1 font-semibold">{skin.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
