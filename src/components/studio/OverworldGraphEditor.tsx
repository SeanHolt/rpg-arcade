"use client";

import { useState } from "react";
import type { RpgFloor } from "@/lib/rpg/schema";
import {
    createStarterOverworld,
    type OverworldConfig,
    type OverworldNode,
} from "@/lib/rpg/overworld-helpers";

type Props = {
    overworld?: OverworldConfig;
    floors: RpgFloor[];
    onChange: (next?: OverworldConfig) => void;
};

export function OverworldGraphEditor({ overworld, floors, onChange }: Props) {
    const [selectedNodeId, setSelectedNodeId] = useState<string>(
        overworld?.startNodeId ?? "node-1"
    );

    if (!overworld) {
        return (
            <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 text-xs">
                <div>
                    <span className="font-bold text-emerald-300">🗺️ Overworld Campaign Map</span>
                    <p className="mt-0.5 text-zinc-400">
                        Turn this dungeon into a branching multi-node campaign with Boss Relic locks.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        const starter = createStarterOverworld(floors.map((f) => f.id));
                        setSelectedNodeId(starter.startNodeId);
                        onChange(starter);
                    }}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
                >
                    + Enable Overworld
                </button>
            </div>
        );
    }

    const selectedNode =
        overworld.nodes.find((n) => n.id === selectedNodeId) ?? overworld.nodes[0];

    const updateNode = (nodeId: string, patch: Partial<OverworldNode>) => {
        onChange({
            ...overworld,
            nodes: overworld.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n)),
        });
    };

    const addNode = () => {
        const id = `node-${Date.now().toString(36)}`;
        const nextNode: OverworldNode = {
            id,
            title: `Region ${overworld.nodes.length + 1}`,
            icon: "⚔️",
            x: 50,
            y: 50,
            floorId: floors[0]?.id ?? "floor-1",
            connectedNodeIds: selectedNode ? [selectedNode.id] : [],
        };
        const updatedNodes = overworld.nodes.map((n) =>
            selectedNode && n.id === selectedNode.id
                ? { ...n, connectedNodeIds: [...n.connectedNodeIds, id] }
                : n
        );
        onChange({ ...overworld, nodes: [...updatedNodes, nextNode] });
        setSelectedNodeId(id);
    };

    const removeNode = (nodeId: string) => {
        if (overworld.nodes.length <= 1) return;
        const remaining = overworld.nodes
            .filter((n) => n.id !== nodeId)
            .map((n) => ({
                ...n,
                connectedNodeIds: n.connectedNodeIds.filter((cid) => cid !== nodeId),
            }));
        const nextStart =
            overworld.startNodeId === nodeId ? remaining[0].id : overworld.startNodeId;
        onChange({ ...overworld, startNodeId: nextStart, nodes: remaining });
        setSelectedNodeId(nextStart);
    };

    const toggleConnection = (targetId: string) => {
        if (!selectedNode || targetId === selectedNode.id) return;
        const exists = selectedNode.connectedNodeIds.includes(targetId);
        const updatedNodes = overworld.nodes.map((n) => {
            if (n.id === selectedNode.id) {
                return {
                    ...n,
                    connectedNodeIds: exists
                        ? n.connectedNodeIds.filter((id) => id !== targetId)
                        : [...n.connectedNodeIds, targetId],
                };
            }
            if (n.id === targetId) {
                return {
                    ...n,
                    connectedNodeIds: exists
                        ? n.connectedNodeIds.filter((id) => id !== selectedNode.id)
                        : Array.from(new Set([...n.connectedNodeIds, selectedNode.id])),
                };
            }
            return n;
        });
        onChange({ ...overworld, nodes: updatedNodes });
    };

    return (
        <div className="space-y-3 rounded-xl border border-emerald-700/50 bg-zinc-900/90 p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-emerald-300">🗺️ Overworld Campaign Editor</span>
                <div className="flex gap-2">
                    <button
                        type="button"
                        disabled={overworld.nodes.length >= 12}
                        onClick={addNode}
                        className="rounded bg-emerald-700 px-2.5 py-1 font-semibold text-white hover:bg-emerald-600 disabled:opacity-40"
                    >
                        + Add Node
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(undefined)}
                        className="rounded border border-red-800 px-2.5 py-1 text-red-300 hover:bg-red-950/60"
                    >
                        Disable
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <input
                    value={overworld.title}
                    onChange={(e) => onChange({ ...overworld, title: e.target.value })}
                    placeholder="World Title"
                    className="rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-zinc-100"
                />
                <select
                    value={overworld.theme}
                    onChange={(e) =>
                        onChange({
                            ...overworld,
                            theme: e.target.value as OverworldConfig["theme"],
                        })
                    }
                    className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-zinc-100"
                >
                    <option value="emerald_valley">🌿 Emerald Valley</option>
                    <option value="ashen_wastes">🌋 Ashen Wastes</option>
                    <option value="star_sector">🌌 Star Sector</option>
                    <option value="frozen_archipelago">❄️ Frozen Archipelago</option>
                </select>
            </div>

            {/* Node Selector Pills */}
            <div className="flex flex-wrap gap-1.5">
                {overworld.nodes.map((n) => (
                    <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedNodeId(n.id)}
                        className={`rounded-lg border px-2.5 py-1 font-semibold ${n.id === selectedNode?.id
                                ? "border-emerald-400 bg-emerald-950/70 text-emerald-200"
                                : "border-zinc-800 bg-zinc-950 text-zinc-400"
                            }`}
                    >
                        {n.icon} {n.title}
                    </button>
                ))}
            </div>

            {selectedNode && (
                <div className="space-y-2.5 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                    <div className="grid grid-cols-[60px_1fr] gap-2">
                        <input
                            value={selectedNode.icon}
                            maxLength={4}
                            onChange={(e) => updateNode(selectedNode.id, { icon: e.target.value || "🏰" })}
                            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-center"
                        />
                        <input
                            value={selectedNode.title}
                            onChange={(e) => updateNode(selectedNode.id, { title: e.target.value })}
                            placeholder="Node Title"
                            className="rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1"
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        <label>
                            Floor
                            <select
                                value={selectedNode.floorId}
                                onChange={(e) => updateNode(selectedNode.id, { floorId: e.target.value })}
                                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1"
                            >
                                {floors.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {f.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Map X ({selectedNode.x}%)
                            <input
                                type="range"
                                min={10}
                                max={90}
                                value={selectedNode.x}
                                onChange={(e) =>
                                    updateNode(selectedNode.id, { x: Number(e.target.value) })
                                }
                                className="mt-2 w-full"
                            />
                        </label>
                        <label>
                            Map Y ({selectedNode.y}%)
                            <input
                                type="range"
                                min={12}
                                max={88}
                                value={selectedNode.y}
                                onChange={(e) =>
                                    updateNode(selectedNode.id, { y: Number(e.target.value) })
                                }
                                className="mt-2 w-full"
                            />
                        </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <input
                            value={selectedNode.requiredRelic ?? ""}
                            onChange={(e) =>
                                updateNode(selectedNode.id, {
                                    requiredRelic: e.target.value.trim() || undefined,
                                })
                            }
                            placeholder="Required Relic (optional)"
                            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1"
                        />
                        <input
                            value={selectedNode.rewardRelic ?? ""}
                            onChange={(e) =>
                                updateNode(selectedNode.id, {
                                    rewardRelic: e.target.value.trim() || undefined,
                                })
                            }
                            placeholder="Reward Relic on Clear"
                            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1"
                        />
                    </div>

                    {overworld.nodes.length > 1 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-zinc-400">Routes:</span>
                            {overworld.nodes
                                .filter((n) => n.id !== selectedNode.id)
                                .map((other) => {
                                    const linked = selectedNode.connectedNodeIds.includes(other.id);
                                    return (
                                        <button
                                            key={other.id}
                                            type="button"
                                            onClick={() => toggleConnection(other.id)}
                                            className={`rounded px-2 py-0.5 text-[11px] ${linked
                                                    ? "bg-emerald-900/70 text-emerald-200"
                                                    : "bg-zinc-900 text-zinc-500"
                                                }`}
                                        >
                                            {linked ? "✓" : "+"} {other.title}
                                        </button>
                                    );
                                })}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-1.5 text-amber-300">
                            <input
                                type="checkbox"
                                checked={Boolean(selectedNode.isFinalCitadel)}
                                onChange={(e) =>
                                    updateNode(selectedNode.id, { isFinalCitadel: e.target.checked })
                                }
                            />
                            <span>👑 Final Citadel (Campaign Victory)</span>
                        </label>

                        {overworld.nodes.length > 1 && (
                            <button
                                type="button"
                                onClick={() => removeNode(selectedNode.id)}
                                className="text-red-400 hover:underline"
                            >
                                Delete Node
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
