import type { RpgBlueprint } from "./schema";
import { hashSeedToNumber } from "./endless-mutators";

function createSeededRng(seedStr: string) {
  let state = hashSeedToNumber(seedStr);
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDailyBlueprint(dateKey = getTodayDateKey()): RpgBlueprint {
  const rng = createSeededRng(`DAILY-${dateKey}`);
  const size = 14;
  const themes = ["crypt", "scifi", "pirate", "magma"] as const;
  const theme = themes[Math.floor(rng() * themes.length)];

  // Build outer walls and interior floor with seeded pillars
  const grid: string[] = [];
  for (let y = 0; y < size; y++) {
    let row = "";
    for (let x = 0; x < size; x++) {
      if (x === 0 || y === 0 || x === size - 1 || y === size - 1) {
        row += "#";
      } else if (x > 2 && x < size - 3 && y > 2 && y < size - 3 && rng() < 0.16) {
        row += "#";
      } else {
        row += ".";
      }
    }
    grid.push(row);
  }

  // Ensure spawn (1,1) and boss corner (size-2, size-2) are open
  const setCell = (x: number, y: number, ch: string) => {
    const chars = grid[y].split("");
    chars[x] = ch;
    grid[y] = chars.join("");
  };
  setCell(1, 1, ".");
  setCell(2, 1, ".");
  setCell(1, 2, ".");
  setCell(size - 2, size - 2, ".");
  setCell(size - 3, size - 2, ".");
  setCell(size - 2, size - 3, ".");

  // Place 2 Healing Shrines
  setCell(2, size - 3, "H");
  setCell(size - 3, 2, "H");

  const mobPool = [
    { name: "Daily Raider", sprite: "🗡️", hp: 24, atk: 7, def: 2, xp: 20, el: "none" as const },
    { name: "Cinder Imp", sprite: "🔥", hp: 22, atk: 8, def: 1, xp: 22, el: "fire" as const },
    { name: "Frost Wraith", sprite: "❄️", hp: 26, atk: 7, def: 3, xp: 25, el: "ice" as const },
    { name: "Venom Stalker", sprite: "🧪", hp: 25, atk: 8, def: 2, xp: 24, el: "venom" as const },
  ];

  const enemies = [];
  const usedCoords = new Set(["1,1", "2,1", "1,2", `${size - 2},${size - 2}`]);

  for (let i = 0; i < 5; i++) {
    let ex = 3 + Math.floor(rng() * (size - 5));
    let ey = 3 + Math.floor(rng() * (size - 5));
    if (grid[ey]?.[ex] === "#" || usedCoords.has(`${ex},${ey}`)) {
      ex = 2 + i;
      ey = 2 + i;
      setCell(ex, ey, ".");
    }
    usedCoords.add(`${ex},${ey}`);
    const tpl = mobPool[Math.floor(rng() * mobPool.length)];
    enemies.push({
      id: `daily-mob-${i}`,
      name: tpl.name,
      sprite: tpl.sprite,
      x: ex,
      y: ey,
      hp: tpl.hp,
      atk: tpl.atk,
      def: tpl.def,
      xpReward: tpl.xp,
      isBoss: false,
      element: tpl.el,
      aiBehavior: "hunter" as const,
    });
  }

  enemies.push({
    id: "daily-boss",
    name: `Chrono Warden (${dateKey})`,
    sprite: "👹",
    x: size - 2,
    y: size - 2,
    hp: 65,
    atk: 12,
    def: 4,
    xpReward: 80,
    isBoss: true,
    element: "fire" as const,
    aiBehavior: "hunter" as const,
  });

  return {
    title: `Daily Challenge • ${dateKey}`,
    description: "One global seeded dungeon every 24 hours. Compete for the fewest turns!",
    difficulty: "Normal",
    theme,
    customSprites: {},
    fogOfWar: true,
    visionRadius: 3,
    player: {
      name: "Daily Challenger",
      sprite: "🧙",
      maxHp: 60,
      atk: 11,
      def: 3,
      startFloorId: "daily-f1",
      startX: 1,
      startY: 1,
    },
    classes: [
      {
        id: "daily-knight",
        name: "Vanguard Knight",
        description: "Armored frontline fighter with high HP and defense.",
        sprite: "🛡️",
        combatType: "melee",
        range: 1,
        maxHp: 70,
        atk: 12,
        def: 5,
        element: "none",
        starterItems: [
          { itemType: "potion", itemName: "Field Draught", value: 35, element: "none" },
        ],
      },
      {
        id: "daily-ranger",
        name: "Astral Marksman",
        description: "Frost-imbued ranged archer who strikes from 3 tiles away.",
        sprite: "🏹",
        combatType: "ranged",
        range: 3,
        maxHp: 55,
        atk: 13,
        def: 3,
        element: "ice",
        starterItems: [
          { itemType: "potion", itemName: "Field Draught", value: 35, element: "none" },
        ],
      },
    ],
    floors: [
      {
        id: "daily-f1",
        name: `Daily Sanctum (${dateKey})`,
        grid,
        enemies,
        chests: [
          {
            id: "daily-chest-1",
            x: size - 2,
            y: 1,
            itemType: "weapon",
            itemName: "Relic Saber",
            value: 4,
            element: "fire",
          },
          {
            id: "daily-chest-2",
            x: 1,
            y: size - 2,
            itemType: "potion",
            itemName: "Greater Elixir",
            value: 50,
            element: "none",
          },
        ],
        npcs: [],
        stairways: [],
      },
    ],
  };
}
