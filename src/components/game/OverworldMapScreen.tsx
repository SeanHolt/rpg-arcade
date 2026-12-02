"use client";

import { useState } from "react";
import {
  isOverworldNodeUnlocked,
  type OverworldConfig,
  type OverworldNode,
} from "@/lib/rpg/overworld-helpers";

type Props = {
  overworld: OverworldConfig;
  heroName: string;
  heroSprite: string;
  heroHp: number;
  heroMaxHp: number;
  heroLevel: number;
  heroGold: number;
  currentNodeId: string;
  clearedNodeIds: string[];
  collectedRelics: string[];
  onEnterNode: (node: OverworldNode) => void;
};

const WORLD_BACKGROUNDS: Record<OverworldConfig["theme"], string> = {
  emerald_valley: "from-emerald-950/70 via-zinc-900 to-teal-950/60",
  ashen_wastes: "from-red-950/70 via-zinc-900 to-amber-950/60",
  star_sector: "from-indigo-950/80 via-zinc-950 to-cyan-950/60",
  frozen_archipelago: "from-sky-950/70 via-zinc-900 to-slate-900",
};

export function OverworldMapScreen({
  overworld,
  heroName,
  heroHp,
  heroMaxHp,
  heroLevel,
  heroGold,
  currentNodeId,
  clearedNodeIds,
  collectedRelics,
  onEnterNode,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(currentNodeId);
  const selectedNode =
    overworld.nodes.find((n) => n.id === selectedId) ?? overworld.nodes[0];

  const lockInfo = selectedNode
    ? isOverworldNodeUnlocked(
        selectedNode,
        currentNodeId,
        clearedNodeIds,
        collectedRelics,
        overworld.nodes
      )
    : { unlocked: false };

  // Build unique undirected edges for SVG lines
  const edges: { from: OverworldNode; to: OverworldNode; key: string }[] = [];
  const seen = new Set<string>();
  for (const node of overworld.nodes) {
    for (const targetId of node.connectedNodeIds) {
      const target = overworld.nodes.find((n) => n.id === targetId);
      if (!target) continue;
      const key = [node.id, target.id].sort().join("--");
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: node, to: target, key });
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 sm:p-6">
      {/* Campaign Header & Persistent Party Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            🗺️ Overworld Campaign Map
          </span>
          <h1 className="text-xl font-bold text-zinc-100">{overworld.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 font-semibold text-zinc-200">
            {heroName} • Lv.{heroLevel}
          </span>
          <span className="rounded-lg border border-emerald-800/60 bg-emerald-950/50 px-3 py-1.5 font-mono text-emerald-300">
            HP {heroHp}/{heroMaxHp}
          </span>
          <span className="rounded-lg border border-amber-800/60 bg-amber-950/50 px-3 py-1.5 font-mono text-amber-300">
            💰 {heroGold}g
          </span>
        </div>
      </div>

      {/* Collected Relics Strip */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-zinc-400">🏺 Boss Relics:</span>
        {collectedRelics.length === 0 ? (
          <span className="text-zinc-500">None recovered yet — clear regions to earn relics!</span>
        ) : (
          collectedRelics.map((relic) => (
            <span
              key={relic}
              className="rounded-full border border-amber-500/50 bg-amber-950/50 px-2.5 py-0.5 font-semibold text-amber-200"
            >
              ✨ {relic}
            </span>
          ))
        )}
      </div>

      {/* Interactive SVG + Node World Map */}
      <div
        className={`relative h-80 w-full overflow-hidden rounded-2xl border border-zinc-800 bg-linear-to-br ${
          WORLD_BACKGROUNDS[overworld.theme]
        }`}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          {edges.map(({ from, to, key }) => {
            const pathCleared =
              clearedNodeIds.includes(from.id) || clearedNodeIds.includes(to.id);
            return (
              <line
                key={key}
                x1={`${from.x}%`}
                y1={`${from.y}%`}
                x2={`${to.x}%`}
                y2={`${to.y}%`}
                stroke={pathCleared ? "#10b981" : "#52525b"}
                strokeWidth={pathCleared ? 3 : 2}
                strokeDasharray={pathCleared ? undefined : "6 6"}
              />
            );
          })}
        </svg>

        {overworld.nodes.map((node) => {
          const isCleared = clearedNodeIds.includes(node.id);
          const isCurrent = node.id === currentNodeId;
          const isSelected = node.id === selectedNode?.id;
          const status = isOverworldNodeUnlocked(
            node,
            currentNodeId,
            clearedNodeIds,
            collectedRelics,
            overworld.nodes
          );

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 transition ${
                isSelected ? "scale-110 z-20" : "z-10 hover:scale-105"
              }`}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-lg shadow-lg ${
                  isCleared
                    ? "border-emerald-400 bg-emerald-950 text-emerald-200"
                    : status.unlocked
                      ? "border-amber-400 bg-zinc-900 text-white"
                      : "border-zinc-700 bg-zinc-950/90 text-zinc-500"
                } ${isSelected ? "ring-4 ring-emerald-500/40" : ""}`}
              >
                {isCleared ? "✅" : status.unlocked ? node.icon : "🔒"}
              </div>
              <span className="whitespace-nowrap rounded bg-zinc-950/90 px-2 py-0.5 text-[11px] font-bold text-zinc-200 shadow">
                {node.title}
                {isCurrent ? " (You)" : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Region Inspector & Enter Action */}
      {selectedNode && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-bold text-zinc-100">
                {selectedNode.icon} {selectedNode.title}
              </span>
              {selectedNode.isFinalCitadel && (
                <span className="rounded bg-red-950/80 px-2 py-0.5 text-[10px] font-bold text-red-300">
                  👑 FINAL CITADEL
                </span>
              )}
              {selectedNode.rewardRelic && (
                <span className="rounded bg-amber-950/70 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  Reward: ✨ {selectedNode.rewardRelic}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400">
              {selectedNode.subtitle ?? "Explore this region and defeat its guardians."}
            </p>
            {!lockInfo.unlocked && lockInfo.reason && (
              <p className="text-xs font-semibold text-amber-400">🔒 {lockInfo.reason}</p>
            )}
          </div>

          <button
            type="button"
            disabled={!lockInfo.unlocked}
            onClick={() => onEnterNode(selectedNode)}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
          >
            {clearedNodeIds.includes(selectedNode.id)
              ? "⚔️ Re-Enter Region"
              : "⚔️ Enter Region"}
          </button>
        </div>
      )}
    </div>
  );
}
