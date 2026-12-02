"use client";

import { useState } from "react";
import { THEME_MUSIC_PRESETS } from "@/lib/audio/music-presets";
import { serializeThemePack, type ThemePackPayload } from "@/lib/rpg/theme-pack-helpers";
import { SpriteDisplay } from "@/components/game/SpriteDisplay";
import { PixelArtModal } from "@/components/studio/PixelArtModal";

type SlotKey = "wall" | "floor" | "stairs" | "chest";

type Props = {
  onPublishPack: (input: {
    name: string;
    category: string;
    priceCoins: number;
    spriteData: string;
  }) => Promise<{ error?: string; ok?: boolean }>;
};

export function ThemePackBuilderCard({ onPublishPack }: Props) {
  const [name, setName] = useState("");
  const [priceCoins, setPriceCoins] = useState(40);
  const [musicTheme, setMusicTheme] = useState<"crypt" | "scifi" | "pirate" | "magma">("crypt");
  const [slots, setSlots] = useState<Partial<Record<SlotKey, string>>>({});
  const [drawingSlot, setDrawingSlot] = useState<SlotKey | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setStatusMsg("Please enter a Theme Pack title.");
      return;
    }

    const payload: ThemePackPayload = {
      ...slots,
      musicTrack: THEME_MUSIC_PRESETS[musicTheme],
    };

    setSubmitting(true);
    setStatusMsg(null);
    const res = await onPublishPack({
      name: name.trim(),
      category: "theme_pack",
      priceCoins: Math.max(0, Math.min(500, priceCoins)),
      spriteData: serializeThemePack(payload),
    });
    setSubmitting(false);

    if (res.error) {
      setStatusMsg(`❌ ${res.error}`);
    } else {
      setName("");
      setSlots({});
      setStatusMsg("✅ Theme Pack published to the Marketplace!");
    }
  };

  return (
    <form
      onSubmit={handlePublish}
      className="space-y-4 rounded-2xl border border-purple-700/50 bg-zinc-900/90 p-5 text-xs"
    >
      {drawingSlot && (
        <PixelArtModal
          title={`Theme Pack Tile: ${drawingSlot}`}
          initialSprite={slots[drawingSlot]}
          onSave={(url) => setSlots((prev) => ({ ...prev, [drawingSlot]: url }))}
          onClose={() => setDrawingSlot(null)}
        />
      )}

      <div>
        <h3 className="text-sm font-bold text-purple-300">
          🎁 Publish a Sprite &amp; Music Theme Pack
        </h3>
        <p className="mt-0.5 text-zinc-400">
          Bundle custom 16×16 tile sprites + a chiptune soundtrack into a 1-click kit for other builders.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Pack Name (e.g. Emerald Ruins Kit)"
          className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100"
        />

        <select
          value={musicTheme}
          onChange={(e) =>
            setMusicTheme(e.target.value as "crypt" | "scifi" | "pirate" | "magma")
          }
          className="rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100"
        >
          <option value="crypt">🎵 Bundled Track: Crypt</option>
          <option value="scifi">🎵 Bundled Track: Sci-Fi</option>
          <option value="pirate">🎵 Bundled Track: Pirate</option>
          <option value="magma">🎵 Bundled Track: Magma</option>
        </select>

        <div className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2">
          <span className="text-zinc-400">🪙 Price:</span>
          <input
            type="number"
            min={0}
            max={500}
            value={priceCoins}
            onChange={(e) => setPriceCoins(Number(e.target.value) || 0)}
            className="w-full bg-transparent font-mono font-bold text-amber-300 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(["wall", "floor", "stairs", "chest"] as SlotKey[]).map((slot) => (
          <button
            key={slot}
            type="button"
            onClick={() => setDrawingSlot(slot)}
            className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 hover:border-purple-500"
          >
            <span className="capitalize text-zinc-300">{slot}</span>
            {slots[slot] ? (
              <SpriteDisplay sprite={slots[slot]!} sizeClass="h-5 w-5" />
            ) : (
              <span className="text-emerald-400">+ Draw</span>
            )}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {statusMsg ? (
          <span className="font-semibold text-amber-300">{statusMsg}</span>
        ) : (
          <span className="text-zinc-500">Creators earn 80% of every coin sale!</span>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-purple-600 px-4 py-2 font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
        >
          {submitting ? "Publishing..." : "Publish Theme Pack"}
        </button>
      </div>
    </form>
  );
}
