import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { RpgBlueprintSchema } from "../src/lib/rpg/schema";
import { SAMPLE_DUNGEON } from "../src/lib/rpg/sample-dungeon";
import { SHOWCASE_DUNGEON } from "../src/lib/rpg/showcase-dungeon";
import {
  PIRATE_SHOWCASE_DUNGEON,
  SCIFI_SHOWCASE_DUNGEON,
} from "../src/lib/rpg/showcase-packs-a";
import {
  CRYPT_SHOWCASE_DUNGEON,
  MAGMA_SHOWCASE_DUNGEON,
} from "../src/lib/rpg/showcase-packs-b";
import { CreateAssetPackSchema } from "../src/lib/rpg/pack-schema";
import { DEFAULT_PACKS_PART_1 } from "../src/lib/rpg/default-packs-1";
import { DEFAULT_PACKS_PART_2 } from "../src/lib/rpg/default-packs-2";
import { OVERWORLD_CAMPAIGN_DUNGEON } from "../src/lib/rpg/overworld-showcase";

const connectionString = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
const adapter = new PrismaBetterSqlite3({ url: connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding JSON RPG Arcade database...");

  const hashedPassword = await bcrypt.hash("arcade123", 10);

  const demoUser = await prisma.user.upsert({
    where: { email: "architect@rpgarcade.dev" },
    update: { isPro: true },
    create: {
      name: "DungeonArchitect",
      email: "architect@rpgarcade.dev",
      password: hashedPassword,
      isPro: true,
      coins: 500,
    },
  });

  const blueprints = [
    { data: SAMPLE_DUNGEON, initialPlays: 42 },
    { data: SHOWCASE_DUNGEON, initialPlays: 128 },
    { data: SCIFI_SHOWCASE_DUNGEON, initialPlays: 96 },
    { data: PIRATE_SHOWCASE_DUNGEON, initialPlays: 84 },
    { data: MAGMA_SHOWCASE_DUNGEON, initialPlays: 112 },
    { data: CRYPT_SHOWCASE_DUNGEON, initialPlays: 73 },
    { data: OVERWORLD_CAMPAIGN_DUNGEON, initialPlays: 64 },
  ];

  for (const item of blueprints) {
    const validated = RpgBlueprintSchema.parse(item.data);

    const existing = await prisma.game.findFirst({
      where: {
        title: validated.title,
        authorId: demoUser.id,
      },
    });

    if (!existing) {
      await prisma.game.create({
        data: {
          title: validated.title,
          description: validated.description,
          difficulty: validated.difficulty,
          floorCount: validated.floors.length,
          gameData: JSON.stringify(validated),
          playCount: item.initialPlays,
          authorId: demoUser.id,
        },
      });
      console.log(`✅ Created game: "${validated.title}"`);
    } else {
      await prisma.game.update({
        where: { id: existing.id },
        data: {
          description: validated.description,
          difficulty: validated.difficulty,
          floorCount: validated.floors.length,
          gameData: JSON.stringify(validated),
        },
      });
      console.log(`🔄 Updated existing game: "${validated.title}"`);
    }
  }
  const defaultPacks = [...DEFAULT_PACKS_PART_1, ...DEFAULT_PACKS_PART_2];
  for (const rawPack of defaultPacks) {
    const validatedPack = CreateAssetPackSchema.parse(rawPack);
    const existingPack = await prisma.assetPack.findFirst({
      where: {
        title: validatedPack.title,
        authorId: demoUser.id,
      },
    });

    if (!existingPack) {
      await prisma.assetPack.create({
        data: {
          title: validatedPack.title,
          description: validatedPack.description,
          price: validatedPack.price,
          spritesJson: JSON.stringify(validatedPack.sprites),
          authorId: demoUser.id,
        },
      });
      console.log(`🎨 Created asset pack: "${validatedPack.title}"`);
    } else {
      await prisma.assetPack.update({
        where: { id: existingPack.id },
        data: {
          description: validatedPack.description,
          price: validatedPack.price,
          spritesJson: JSON.stringify(validatedPack.sprites),
        },
      });
      console.log(`🔄 Updated asset pack: "${validatedPack.title}"`);
    }
  }
  console.log(
    "🎉 Seed complete! Demo login: architect@rpgarcade.dev / arcade123",
  );
}

main()
  .catch((err) => {
    console.error("❌ Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
