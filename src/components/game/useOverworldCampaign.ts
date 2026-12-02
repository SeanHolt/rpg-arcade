"use client";

import { useEffect, useState } from "react";
import type { RpgBlueprint } from "@/lib/rpg/schema";
import type { OverworldNode } from "@/lib/rpg/overworld-helpers";
import { useGameStore } from "@/store/useGameStore";

function findFloorSpawn(blueprint: RpgBlueprint, floorId: string): { x: number; y: number } {
  if (blueprint.player.startFloorId === floorId) {
    return { x: blueprint.player.startX, y: blueprint.player.startY };
  }
  const floor = blueprint.floors.find((f) => f.id === floorId);
  if (!floor) return { x: 1, y: 1 };

  for (let y = 1; y < floor.grid.length - 1; y++) {
    for (let x = 1; x < floor.grid[y].length - 1; x++) {
      if (floor.grid[y][x] === ".") {
        return { x, y };
      }
    }
  }
  return { x: 1, y: 1 };
}

export function useOverworldCampaign(blueprint: RpgBlueprint) {
  const overworld = blueprint.overworld;
  const status = useGameStore((s) => s.status);

  const [prevBlueprint, setPrevBlueprint] = useState<RpgBlueprint>(blueprint);
  const [inWorldMap, setInWorldMap] = useState<boolean>(Boolean(overworld));
  const [currentNodeId, setCurrentNodeId] = useState<string>(
    overworld?.startNodeId ?? ""
  );
  const [clearedNodeIds, setClearedNodeIds] = useState<string[]>([]);
  const [collectedRelics, setCollectedRelics] = useState<string[]>([]);

  // Reset campaign state during render when switching dungeons
  if (prevBlueprint !== blueprint) {
    setPrevBlueprint(blueprint);
    setInWorldMap(Boolean(overworld));
    setCurrentNodeId(overworld?.startNodeId ?? "");
    setClearedNodeIds([]);
    setCollectedRelics([]);
  }

  // Subscribe to external Zustand store transitions for floor victory
  useEffect(() => {
    if (!overworld) return;

    return useGameStore.subscribe((state, prevState) => {
      if (prevState.status === "victory" || state.status !== "victory") return;

      const activeNode = overworld.nodes.find((n) => n.id === currentNodeId);
      if (!activeNode) return;

      const updatedCleared = clearedNodeIds.includes(activeNode.id)
        ? clearedNodeIds
        : [...clearedNodeIds, activeNode.id];

      const updatedRelics =
        activeNode.rewardRelic && !collectedRelics.includes(activeNode.rewardRelic)
          ? [...collectedRelics, activeNode.rewardRelic]
          : collectedRelics;

      setClearedNodeIds(updatedCleared);
      setCollectedRelics(updatedRelics);

      const allNodesCleared = overworld.nodes.every((n) => updatedCleared.includes(n.id));
      if (!activeNode.isFinalCitadel && !allNodesCleared) {
        useGameStore.setState({ status: "playing" });
        setInWorldMap(true);
      }
    });
  }, [overworld, currentNodeId, clearedNodeIds, collectedRelics]);

  const enterNode = (node: OverworldNode) => {
    const state = useGameStore.getState();
    if (!state.player) return;

    const spawn = findFloorSpawn(blueprint, node.floorId);
    setCurrentNodeId(node.id);
    setInWorldMap(false);

    useGameStore.setState({
      currentFloorId: node.floorId,
      status: "playing",
      player: {
        ...state.player,
        x: spawn.x,
        y: spawn.y,
      },
      logs: [
        ...state.logs,
        `🗺️ Traveled to ${node.title}${node.rewardRelic ? ` (Relic: ${node.rewardRelic})` : ""}!`,
      ],
    });
  };

  const returnToWorldMap = () => {
    setInWorldMap(true);
  };

  return {
    hasOverworld: Boolean(overworld),
    overworld,
    inWorldMap: Boolean(overworld) && inWorldMap && status === "playing",
    currentNodeId,
    clearedNodeIds,
    collectedRelics,
    enterNode,
    returnToWorldMap,
  };
}
