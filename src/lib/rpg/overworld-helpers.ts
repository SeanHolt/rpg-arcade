export type OverworldNode = {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  x: number; // 10..90 percentage on world canvas
  y: number; // 10..90 percentage on world canvas
  floorId: string;
  connectedNodeIds: string[];
  requiredRelic?: string;
  rewardRelic?: string;
  isFinalCitadel?: boolean;
};

export type OverworldConfig = {
  title: string;
  theme: "emerald_valley" | "ashen_wastes" | "star_sector" | "frozen_archipelago";
  startNodeId: string;
  nodes: OverworldNode[];
};

export function isOverworldNodeUnlocked(
  node: OverworldNode,
  currentNodeId: string,
  clearedNodeIds: string[],
  collectedRelics: string[],
  allNodes: OverworldNode[]
): { unlocked: boolean; reason?: string } {
  if (node.id === currentNodeId || clearedNodeIds.includes(node.id)) {
    return { unlocked: true };
  }

  // Must be adjacent to current node OR any already-cleared node
  const frontierIds = new Set([currentNodeId, ...clearedNodeIds]);
  const isAdjacent = allNodes.some(
    (other) =>
      frontierIds.has(other.id) &&
      (other.connectedNodeIds.includes(node.id) || node.connectedNodeIds.includes(other.id))
  );

  if (!isAdjacent) {
    return { unlocked: false, reason: "Path not yet reached" };
  }

  if (node.requiredRelic && !collectedRelics.includes(node.requiredRelic)) {
    return { unlocked: false, reason: `Requires Relic: ${node.requiredRelic}` };
  }

  return { unlocked: true };
}

export function createStarterOverworld(floorIds: string[]): OverworldConfig {
  const f1 = floorIds[0] ?? "floor-1";
  const f2 = floorIds[1] ?? f1;
  return {
    title: "The Shattered Realms",
    theme: "emerald_valley",
    startNodeId: "node-1",
    nodes: [
      {
        id: "node-1",
        title: "Outpost Crossing",
        subtitle: "Recover the Sunstone Seal",
        icon: "🏕️",
        x: 22,
        y: 55,
        floorId: f1,
        connectedNodeIds: ["node-2"],
        rewardRelic: "Sunstone Seal",
      },
      {
        id: "node-2",
        title: "Obsidian Citadel",
        subtitle: "Final Campaign Fortress",
        icon: "🏰",
        x: 76,
        y: 42,
        floorId: f2,
        connectedNodeIds: ["node-1"],
        requiredRelic: "Sunstone Seal",
        isFinalCitadel: true,
      },
    ],
  };
}
