"use client";

import { useState, useTransition } from "react";
import { unlockAssetPack } from "@/actions/marketplace";
import type { PackSpritesPayload } from "@/lib/rpg/pack-schema";
import { SpriteDisplay } from "@/components/game/SpriteDisplay";
import { CreatePackModal } from "./CreatePackModal";
import { CoinBadge } from "../ui/CoinBadge";

export type MarketplacePackItem = {
  id: string;
  title: string;
  description: string;
  price: number;
  authorName: string;
  isOwned: boolean;
  sprites: PackSpritesPayload;
};

type Props = {
  isLoggedIn: boolean;
  userCoins: number;
  packs: MarketplacePackItem[];
};

export function MarketplaceFeed({ isLoggedIn, userCoins, packs }: Props) {
  const [showCreate, setShowCreate] = useState(false);
  const [musicOnly, setMusicOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleUnlock = (packId: string) => {
    setError(null);
    startTransition(async () => {
      const res = await unlockAssetPack(packId);
      if (res.error) setError(res.error);
    });
  };

  const visiblePacks = musicOnly
    ? packs.filter((p) => Boolean(p.sprites.musicTrack))
    : packs;

  return (
    <div className="space-y-6">
      {showCreate && <CreatePackModal onClose={() => setShowCreate(false)} />}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Creator Asset Marketplace</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Unlock community pixel-art tile, sprite, and chiptune music theme packs for Visual Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMusicOnly((v) => !v)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              musicOnly
                ? "border-purple-500 bg-purple-950/60 text-purple-200"
                : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            🎵 {musicOnly ? "Showing Theme Packs" : "Filter: Music + Sprite Kits"}
          </button>

          {isLoggedIn && (
            <>
              <div className="rounded-xl border border-amber-700/50 bg-amber-950/50 px-3.5 py-2 text-xs font-bold text-amber-300">
                <CoinBadge amount={`${userCoins} Coins`} />
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                + Create &amp; Sell Pack
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-800 bg-red-950/70 p-3 text-xs text-red-200">
          {error}
        </p>
      )}

      {visiblePacks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 p-12 text-center text-sm text-zinc-400">
          {musicOnly
            ? "No Theme Packs with bundled chiptune tracks yet. Create one with '+ Create & Sell Pack'!"
            : "No asset packs published yet. Click '+ Create & Sell Pack' to publish the first one!"}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePacks.map((pack) => {
            const tileList = Object.entries(pack.sprites.tiles).filter(([, v]) => Boolean(v));
            return (
              <article
                key={pack.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold text-zinc-100">{pack.title}</h2>
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      {pack.price === 0 ? "FREE" : <CoinBadge amount={pack.price} />}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">By {pack.authorName}</p>
                  <p className="mt-2 text-xs text-zinc-300">{pack.description}</p>

                  {pack.sprites.musicTrack && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-purple-700/50 bg-purple-950/40 px-2.5 py-1 text-[11px] font-semibold text-purple-200">
                      🎵 Bundled Chiptune ({pack.sprites.musicTrack.tempoBpm} BPM •{" "}
                      {pack.sprites.musicTrack.waveform})
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2 rounded-lg bg-zinc-950 p-2.5">
                    {tileList.map(([key, url]) => (
                      <div key={key} title={`Tile: ${key}`} className="rounded bg-zinc-900 p-1">
                        <SpriteDisplay sprite={url!} sizeClass="h-6 w-6" />
                      </div>
                    ))}
                    {pack.sprites.entities.map((ent, i) => (
                      <div key={i} title={ent.label} className="rounded bg-zinc-900 p-1">
                        <SpriteDisplay sprite={ent.sprite} sizeClass="h-6 w-6" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 border-t border-zinc-800 pt-3">
                  {pack.isOwned ? (
                    <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/40 py-2 text-center text-xs font-semibold text-emerald-300">
                      ✓ Unlocked in Studio
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!isLoggedIn || isPending}
                      onClick={() => handleUnlock(pack.id)}
                      className="w-full rounded-lg bg-amber-600 py-2 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-40"
                    >
                      {!isLoggedIn
                        ? "Log in to Unlock"
                        : pack.price === 0
                          ? "Unlock Free Pack"
                          : `Buy for ${pack.price} Coins`}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
