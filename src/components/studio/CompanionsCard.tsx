"use client";

import { useState } from "react";
import type { RpgCompanion } from "@/lib/rpg/schema";
import { useEditorStore } from "@/store/useEditorStore";
import { SpriteDisplay } from "@/components/game/SpriteDisplay";
import { PixelArtModal } from "./PixelArtModal";

type Props = {
  companions: RpgCompanion[];
  onUpdateCompanion: (id: string, fields: Partial<RpgCompanion>) => void;
  onRemoveCompanion: (id: string) => void;
};

export function CompanionsCard({
  companions,
  onUpdateCompanion,
  onRemoveCompanion,
}: Props) {
  const { activeTool, setActiveTool } = useEditorStore();
  const [drawingId, setDrawingId] = useState<string | null>(null);
  const activeComp = companions.find((c) => c.id === drawingId);

  return (
    <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 text-xs">
      {activeComp && (
        <PixelArtModal
          title={`Companion: ${activeComp.name}`}
          initialSprite={activeComp.sprite}
          onSave={(url) => onUpdateCompanion(activeComp.id, { sprite: url })}
          onClose={() => setDrawingId(null)}
        />
      )}

      <div className="flex items-center justify-between">
        <h3 className="font-semibold uppercase text-zinc-300">
          🐾 Companions &amp; Pets ({companions.length}/6)
        </h3>
        <button
          type="button"
          onClick={() => setActiveTool("companion" as typeof activeTool)}
          className={`rounded-lg px-2.5 py-1 font-semibold ${
            (activeTool as string) === "companion"
              ? "bg-emerald-600 text-white"
              : "border border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
          }`}
        >
          + Stamp Pet
        </button>
      </div>

      {companions.length === 0 ? (
        <p className="text-zinc-500">
          Click <strong>+ Stamp Pet</strong> then click any floor tile to place a recruitable ally.
        </p>
      ) : (
        <div className="space-y-2">
          {companions.map((c) => (
            <div key={c.id} className="space-y-1.5 rounded-lg bg-zinc-950 p-2">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <SpriteDisplay sprite={c.sprite} sizeClass="h-6 w-6" />
                  <input
                    value={c.name}
                    onChange={(e) => onUpdateCompanion(c.id, { name: e.target.value })}
                    className="w-28 rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-semibold"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setDrawingId(c.id)}
                    className="rounded bg-zinc-800 px-1.5 py-0.5 text-emerald-300"
                  >
                    🎨
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveCompanion(c.id)}
                    className="text-zinc-500 hover:text-red-400"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1 text-[11px]">
                <select
                  value={c.role}
                  onChange={(e) =>
                    onUpdateCompanion(c.id, {
                      role: e.target.value as "striker" | "healer",
                      sprite: e.target.value === "healer" ? "🧚" : "🐺",
                    })
                  }
                  className="rounded border border-zinc-700 bg-zinc-900 px-1 py-0.5"
                >
                  <option value="striker">⚔️ Striker</option>
                  <option value="healer">💚 Healer</option>
                </select>

                <label className="flex items-center gap-1">
                  <span>PWR</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={c.power}
                    onChange={(e) =>
                      onUpdateCompanion(c.id, {
                        power: Math.max(1, Number(e.target.value) || 5),
                      })
                    }
                    className="w-full rounded border border-zinc-700 bg-zinc-900 px-1 py-0.5"
                  />
                </label>

                <label className="flex items-center gap-1">
                  <span>Gold</span>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={c.recruitCost}
                    onChange={(e) =>
                      onUpdateCompanion(c.id, {
                        recruitCost: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded border border-zinc-700 bg-zinc-900 px-1 py-0.5"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
