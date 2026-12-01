import type { RpgBlueprint } from "./schema";

export type EndlessMutatorId =
  | "glass_cannon"
  | "iron_fortress"
  | "blindfolded"
  | "gold_rush";

export type EndlessMutatorDef = {
  id: EndlessMutatorId;
  icon: string;
  label: string;
  description: string;
};

export const ENDLESS_MUTATORS: EndlessMutatorDef[] = [
  {
    id: "glass_cannon",
    icon: "⚡",
    label: "Glass Cannon",
    description: "2× Hero ATK, but 50% Max HP.",
  },
  {
    id: "iron_fortress",
    icon: "🛡️",
    label: "Iron Fortress",
    description: "+4 Hero DEF & +20 Max HP, but -2 Hero ATK.",
  },
  {
    id: "blindfolded",
    icon: "🌑",
    label: "Abyssal Fog",
    description: "Fog of War enabled with 1-tile vision radius.",
  },
  {
    id: "gold_rush",
    icon: "💰",
    label: "Bounty Hunter",
    description: "Enemies grant +50% bonus XP on kill.",
  },
];

export function generateRandomSeedCode(): string {
  return `ABYSS-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

export function hashSeedToNumber(seed: string): number {
  let h = 2166136261;
  const clean = seed.trim().toUpperCase() || "DEFAULT";
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function applyEndlessMutatorsToBlueprint(
  base: RpgBlueprint,
  seed: string,
  activeMutators: EndlessMutatorId[]
): RpgBlueprint {
  const mutSet = new Set(activeMutators);
  const seedHash = hashSeedToNumber(seed);

  const scaleHero = <T extends { maxHp: number; atk: number; def: number }>(h: T): T => {
    let maxHp = h.maxHp;
    let atk = h.atk;
    let def = h.def;

    if (mutSet.has("glass_cannon")) {
      maxHp = Math.max(10, Math.floor(maxHp * 0.5));
      atk = Math.max(2, atk * 2);
    }
    if (mutSet.has("iron_fortress")) {
      maxHp += 20;
      def += 4;
      atk = Math.max(1, atk - 2);
    }

    return { ...h, maxHp, atk, def };
  };

  const labels = ENDLESS_MUTATORS.filter((m) => mutSet.has(m.id)).map(
    (m) => `${m.icon} ${m.label}`
  );

  // Use deterministic seed hash to pick floor theme when a custom seed is active
  const themeOrder = ["crypt", "scifi", "pirate", "magma"] as const;
  const seededTheme = themeOrder[seedHash % themeOrder.length];

  return {
    ...base,
    title: `Endless Abyss [${seed.trim().toUpperCase() || "RANDOM"}]`,
    description:
      labels.length > 0
        ? `Active Mutators: ${labels.join(" • ")}`
        : base.description,
    theme: seededTheme,
    fogOfWar: mutSet.has("blindfolded") ? true : base.fogOfWar,
    visionRadius: mutSet.has("blindfolded") ? 1 : base.visionRadius,
    player: scaleHero(base.player),
    classes: (base.classes ?? []).map((cls) => scaleHero(cls)),
    floors: base.floors.map((f) => ({
      ...f,
      enemies: f.enemies.map((e) => ({
        ...e,
        xpReward: mutSet.has("gold_rush")
          ? Math.round(e.xpReward * 1.5)
          : e.xpReward,
      })),
    })),
  };
}
