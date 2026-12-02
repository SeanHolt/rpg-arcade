import { z } from "zod";
export const ItemTypeEnum = z.enum([
  "potion",
  "weapon",
  "armor",
  "helmet",
  "boots",
  "ring",
]);
export type RpgItemType = z.infer<typeof ItemTypeEnum>;

export const ElementTypeSchema = z
  .enum(["none", "fire", "ice", "venom"])
  .default("none");
export const EnemySpecialSchema = z.object({
  name: z.string().min(1).max(32),
  multiplier: z.number().min(1.2).max(3.5).default(2),
  cooldown: z.number().int().min(2).max(8).default(3),
});
const CoordinateSchema = z.object({
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
});

export const StarterItemSchema = z.object({
  itemType: ItemTypeEnum.default("weapon"),
  itemName: z.string().min(1).max(40),
  value: z.number().int().min(1).max(999),
  element: ElementTypeSchema,
});

export const ClassSkillSchema = z.object({
  name: z.string().min(1).max(30),
  type: z.enum(["cleave", "piercing_shot", "mend", "blink"]),
  cooldown: z.number().int().min(1).max(12).default(4),
});
const SpriteFieldSchema = z
  .string()
  .min(1)
  .max(12000, "Sprite image data is too large (keep pixel art under 12KB)")
  .refine(
    (val) => val.length <= 8 || val.startsWith("data:image/png;base64,"),
    "Sprite must be an emoji or a PNG data URL.",
  );
const CompanionSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().min(1).max(32),
  sprite: SpriteFieldSchema.default("🐺"),
  spriteFrame2: SpriteFieldSchema.optional(),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  role: z.enum(["striker", "healer"]).default("striker"),
  power: z.number().int().min(1).max(50).default(5),
  recruitCost: z.number().int().min(0).max(500).default(0),
});
export const HeroClassSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().min(1).max(30),
  sprite: SpriteFieldSchema.default("🧙"),
  spriteFrame2: SpriteFieldSchema.optional(),
  description: z.string().max(160).default(""),
  combatType: z.enum(["melee", "ranged"]).default("melee"),
  range: z.number().int().min(1).max(5).default(1),
  maxHp: z.number().int().min(10).max(9999).default(100),
  atk: z.number().int().min(1).max(999).default(16),
  def: z.number().int().min(0).max(999).default(5),
  starterItems: z.array(StarterItemSchema).max(5).default([]),
  skill: ClassSkillSchema.optional(),
  element: ElementTypeSchema,
});
const BossPhase2Schema = z.object({
  triggerHpPercent: z.number().int().min(10).max(90).default(50),
  name: z.string().min(1).max(40),
  sprite: SpriteFieldSchema,
  atkBonus: z.number().int().min(0).max(100).default(5),
  defBonus: z.number().int().min(0).max(100).default(2),
  element: ElementTypeSchema,
  battleCry: z.string().min(1).max(120).default("Unleashes true power!"),
});

const WeatherTypeEnum = z
  .enum(["none", "embers", "snow", "spores", "starlight"])
  .default("none");

export const EnemySchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().min(1).max(40),
  sprite: SpriteFieldSchema.default("👹"),
  spriteFrame2: SpriteFieldSchema.optional(),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  hp: z.number().int().min(1).max(9999),
  atk: z.number().int().min(1).max(999),
  def: z.number().int().min(0).max(999).default(0),
  xpReward: z.number().int().min(1).max(9999).default(20),
  isBoss: z.boolean().default(false),
  element: ElementTypeSchema,
  aiBehavior: z.enum(["stationary", "patrol", "hunter"]).default("stationary"),
  specialAttack: EnemySpecialSchema.optional(),
  phase2: BossPhase2Schema.optional(),
  introTaunt: z.string().max(140).optional(),
  defeatLine: z.string().max(140).optional(),
});

export const ChestSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  itemType: ItemTypeEnum.default("weapon"),
  itemName: z.string().min(1).max(40),
  value: z.number().int().min(1).max(999),
  element: ElementTypeSchema,
});

export const StairwaySchema = z.object({
  from: CoordinateSchema,
  toFloorId: z.string().min(1).max(40),
  to: CoordinateSchema,
  label: z.string().max(60).optional(),
});
export const ShopItemSchema = z.object({
  id: z.string().min(1).max(40),
  itemType: ItemTypeEnum.default("weapon"),
  itemName: z.string().min(1).max(40),
  value: z.number().int().min(1).max(999),
  goldCost: z.number().int().min(1).max(9999),
  element: ElementTypeSchema,
});
export const NpcQuestSchema = z.object({
  id: z.string().min(1).max(40),
  title: z.string().min(1).max(60),
  goalType: z.enum(["kill_enemies", "open_chests"]),
  targetCount: z.number().int().min(1).max(50),
  rewardGold: z.number().int().min(0).max(5000).default(30),
  rewardXp: z.number().int().min(0).max(5000).default(40),
  rewardItem: StarterItemSchema.optional(),
});

export const NpcSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().min(1).max(40),
  sprite: SpriteFieldSchema.default("🧙‍♂️"),
  spriteFrame2: SpriteFieldSchema.optional(),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  role: z.enum(["story", "merchant"]).default("story"),
  dialogue: z.string().min(1).max(400),
  shopItems: z.array(ShopItemSchema).max(6).default([]),
  quest: NpcQuestSchema.optional(),
});
export const MusicNoteEnum = z.enum([
  "REST",
  "C3",
  "D3",
  "E3",
  "F3",
  "G3",
  "A3",
  "B3",
  "C4",
  "D4",
  "E4",
  "F4",
  "G4",
  "A4",
  "B4",
  "C5",
]);
export const OverworldNodeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(40),
  subtitle: z.string().max(80).optional(),
  icon: z.string().min(1).max(8).default("🏰"),
  x: z.number().min(5).max(95),
  y: z.number().min(5).max(95),
  floorId: z.string().min(1),
  connectedNodeIds: z.array(z.string()).default([]),
  requiredRelic: z.string().max(40).optional(),
  rewardRelic: z.string().max(40).optional(),
  isFinalCitadel: z.boolean().optional(),
});

export const OverworldConfigSchema = z.object({
  title: z.string().min(1).max(60),
  theme: z
    .enum([
      "emerald_valley",
      "ashen_wastes",
      "star_sector",
      "frozen_archipelago",
    ])
    .default("emerald_valley"),
  startNodeId: z.string().min(1),
  nodes: z.array(OverworldNodeSchema).min(1).max(12),
});
export const FloorPropSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  sprite: SpriteFieldSchema,
  spriteFrame2: SpriteFieldSchema.optional(),
});
export const FloorMusicSchema = z.object({
  tempoBpm: z.number().int().min(70).max(200).default(120),
  waveform: z.enum(["triangle", "square", "sawtooth"]).default("triangle"),
  notes: z.array(MusicNoteEnum).length(8),
  bassEnabled: z.boolean().optional(),
  drumPattern: z.enum(["none", "march", "boss_rush", "ambient"]).optional(),
});
export const PortalRuneSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  targetX: z.number().int().min(0).max(49),
  targetY: z.number().int().min(0).max(49),
  color: z.enum(["cyan", "purple", "amber"]).default("cyan"),
  oneWay: z.boolean().default(false),
});
export const SecretWallSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
});

export const FloorTrapSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  trapType: z.enum(["spikes", "poison_vent", "lava_crack"]).default("spikes"),
  damage: z.number().int().min(1).max(100).default(8),
});
export const RiddleSchema = z.object({
  question: z.string().min(3).max(160),
  options: z.array(z.string().min(1).max(60)).min(2).max(4),
  correctIndex: z.number().int().min(0).max(3),
  rewardGold: z.number().int().min(0).max(500).default(25),
  rewardXp: z.number().int().min(0).max(500).default(30),
});

export const SignSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  title: z.string().min(1).max(48).default("Carved Monument"),
  message: z.string().min(1).max(280),
  riddle: RiddleSchema.optional(),
});

export const PushBlockSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
});

export const PressurePlateSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  gateId: z.string().min(1).max(40),
});

export const LeverSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  gateId: z.string().min(1).max(40),
});

export const PuzzleGateSchema = z.object({
  id: z.string().min(1).max(40),
  x: z.number().int().min(0).max(49),
  y: z.number().int().min(0).max(49),
  label: z.string().min(1).max(32).default("Iron Gate"),
});
export const FloorSchema = z
  .object({
    id: z.string().min(1).max(40),
    name: z.string().min(1).max(60),
    grid: z
      .array(
        z
          .string()
          .min(5, "Map width must be at least 5 tiles")
          .max(40, "Map width cannot exceed 40 tiles")
          .regex(
            /^[#.SH]+$/,
            "Grid can only contain '#', '.', 'S', or 'H' tiles",
          ),
      )
      .min(5, "Map height must be at least 5 tiles")
      .max(40, "Map height cannot exceed 40 tiles"),
    tileVariants: z
      .record(z.string(), z.number().int().min(0).max(3))
      .optional(),
    props: z.array(FloorPropSchema).max(60).optional(),
    portals: z.array(PortalRuneSchema).max(12).optional(),
    secretWalls: z.array(SecretWallSchema).max(20).optional(),
    traps: z.array(FloorTrapSchema).max(30).optional(),
    signs: z.array(SignSchema).max(15).optional(),
    pushBlocks: z.array(PushBlockSchema).max(15).optional(),
    pressurePlates: z.array(PressurePlateSchema).max(15).optional(),
    levers: z.array(LeverSchema).max(15).optional(),
    puzzleGates: z.array(PuzzleGateSchema).max(15).optional(),
    companions: z.array(CompanionSchema).max(6).optional(),
    enemies: z.array(EnemySchema).max(50).default([]),
    chests: z.array(ChestSchema).max(30).default([]),
    npcs: z.array(NpcSchema).max(20).default([]),
    stairways: z.array(StairwaySchema).max(20).default([]),
    musicTrack: FloorMusicSchema.optional(),
    weather: WeatherTypeEnum.optional(),
  })
  .refine(
    (floor) => {
      const width = floor.grid.at(0)?.length ?? 0;
      return width > 0 && floor.grid.every((row) => row.length === width);
    },
    { message: "Every row in a floor grid must have the exact same width." },
  );

export const CustomSpritesSchema = z
  .object({
    wall: SpriteFieldSchema.optional(),
    wallVariants: z.array(SpriteFieldSchema).max(4).optional(),
    floor: SpriteFieldSchema.optional(),
    floorVariants: z.array(SpriteFieldSchema).max(4).optional(),
    stairs: SpriteFieldSchema.optional(),
    shrine: SpriteFieldSchema.optional(),
    shrineFrame2: SpriteFieldSchema.optional(),
    chest: SpriteFieldSchema.optional(),
  })
  .default({});
export const RpgBlueprintSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters").max(80),
    description: z
      .string()
      .min(10, "Description must be at least 10 characters")
      .max(500),
    difficulty: z.enum(["Easy", "Normal", "Hard"]).default("Normal"),
    theme: z.enum(["crypt", "scifi", "pirate", "magma"]).default("crypt"),
    overworld: OverworldConfigSchema.optional(),
    customSprites: CustomSpritesSchema,
    fogOfWar: z.boolean().default(false),
    visionRadius: z.number().int().min(1).max(6).default(2),
    player: z.object({
      name: z.string().min(1).max(30).default("Hero"),
      sprite: z.string().min(1).max(8).default("🧙"),
      spriteFrame2: SpriteFieldSchema.optional(),
      startFloorId: z.string().min(1),
      startX: z.number().int().min(0),
      startY: z.number().int().min(0),
      maxHp: z.number().int().min(10).max(9999).default(100),
      atk: z.number().int().min(1).max(999).default(15),
      def: z.number().int().min(0).max(999).default(5),
    }),
    classes: z.array(HeroClassSchema).max(12).default([]),
    floors: z
      .array(FloorSchema)
      .min(1, "Dungeon must have at least 1 floor")
      .max(30, "Dungeon cannot exceed 15 floors"),
  })
  .superRefine((data, ctx) => {
    const floorMap = new Map(data.floors.map((f) => [f.id, f]));

    if (floorMap.size !== data.floors.length) {
      ctx.addIssue({
        code: "custom",
        message: "All floors must have unique IDs.",
      });
      return;
    }

    const hasBoss = data.floors.some((f) => f.enemies.some((e) => e.isBoss));
    if (!hasBoss) {
      ctx.addIssue({
        code: "custom",
        message:
          "Your RPG must include at least one enemy with 'isBoss: true'.",
      });
    }

    const isWalkable = (floorId: string, x: number, y: number): boolean => {
      const floor = floorMap.get(floorId);
      if (!floor) return false;
      const tile = floor.grid.at(y)?.at(x);
      return tile !== undefined && tile !== "#";
    };

    if (!floorMap.has(data.player.startFloorId)) {
      ctx.addIssue({
        code: "custom",
        message: `Player startFloorId "${data.player.startFloorId}" does not exist.`,
      });
    } else if (
      !isWalkable(
        data.player.startFloorId,
        data.player.startX,
        data.player.startY,
      )
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Player starting coordinates must land on a walkable tile.",
      });
    }

    for (const floor of data.floors) {
      for (const enemy of floor.enemies) {
        if (!isWalkable(floor.id, enemy.x, enemy.y)) {
          ctx.addIssue({
            code: "custom",
            message: `Enemy "${enemy.name}" on floor "${floor.id}" is out of bounds or in a wall.`,
          });
        }
      }

      for (const chest of floor.chests) {
        if (!isWalkable(floor.id, chest.x, chest.y)) {
          ctx.addIssue({
            code: "custom",
            message: `Chest "${chest.itemName}" on floor "${floor.id}" is out of bounds or in a wall.`,
          });
        }
      }
      for (const npc of floor.npcs) {
        if (!isWalkable(floor.id, npc.x, npc.y)) {
          ctx.addIssue({
            code: "custom",
            message: `NPC "${npc.name}" on floor "${floor.id}" is out of bounds or in a wall.`,
          });
        }
      }

      for (const stairs of floor.stairways) {
        if (!isWalkable(floor.id, stairs.from.x, stairs.from.y)) {
          ctx.addIssue({
            code: "custom",
            message: `Stairway origin (${stairs.from.x}, ${stairs.from.y}) on floor "${floor.id}" is invalid.`,
          });
        }
        if (!floorMap.has(stairs.toFloorId)) {
          ctx.addIssue({
            code: "custom",
            message: `Stairway on floor "${floor.id}" points to unknown floor "${stairs.toFloorId}".`,
          });
        } else if (!isWalkable(stairs.toFloorId, stairs.to.x, stairs.to.y)) {
          ctx.addIssue({
            code: "custom",
            message: `Stairway destination (${stairs.to.x}, ${stairs.to.y}) on "${stairs.toFloorId}" is invalid.`,
          });
        }
      }
    }
  });
export type ElementType = z.infer<typeof ElementTypeSchema>;
export type RpgBlueprint = z.infer<typeof RpgBlueprintSchema>;
export type RpgHeroClass = z.infer<typeof HeroClassSchema>;
export type RpgStarterItem = z.infer<typeof StarterItemSchema>;
export type RpgFloor = z.infer<typeof FloorSchema>;
export type RpgEnemy = z.infer<typeof EnemySchema>;
export type RpgChest = z.infer<typeof ChestSchema>;
export type RpgStairway = z.infer<typeof StairwaySchema>;
export type RpgNpc = z.infer<typeof NpcSchema>;
export type RpgShopItem = z.infer<typeof ShopItemSchema>;
export type RpgNpcQuest = z.infer<typeof NpcQuestSchema>;
export type RpgClassSkill = z.infer<typeof ClassSkillSchema>;
export type RpgEnemySpecial = z.infer<typeof EnemySpecialSchema>;
export type RpgMusicNote = z.infer<typeof MusicNoteEnum>;
export type RpgFloorMusic = z.infer<typeof FloorMusicSchema>;
export type RpgFloorProp = z.infer<typeof FloorPropSchema>;
export type RpgPortalRune = z.infer<typeof PortalRuneSchema>;
export type RpgSecretWall = z.infer<typeof SecretWallSchema>;
export type RpgFloorTrap = z.infer<typeof FloorTrapSchema>;
export type RpgSign = z.infer<typeof SignSchema>;
export type RpgPushBlock = z.infer<typeof PushBlockSchema>;
export type RpgPressurePlate = z.infer<typeof PressurePlateSchema>;
export type RpgLever = z.infer<typeof LeverSchema>;
export type RpgPuzzleGate = z.infer<typeof PuzzleGateSchema>;
export type RpgBossPhase2 = z.infer<typeof BossPhase2Schema>;
export type FloorWeatherType = z.infer<typeof WeatherTypeEnum>;
export type RpgCompanion = z.infer<typeof CompanionSchema>;
