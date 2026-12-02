import { THEME_MUSIC_PRESETS } from "@/lib/audio/music-presets";
import type { SeedAssetPackDef } from "./default-packs-1";
import { make16x16Png } from "./png-encoder";

export const DEFAULT_PACKS_PART_2: SeedAssetPackDef[] = [
  {
    title: "Neon Cyber Citadel Full Kit",
    description:
      "COMPLETE THEME KIT: Cybernetic bulkhead walls, Holo-Stairs, Security Drone sprite, and 8-bit Sci-Fi Synth music.",
    price: 75,
    sprites: {
      tiles: {
        wall: make16x16Png(
          [
            "DDDDDDDDDDDDDDDD",
            "DCCCCCCCCCCCCCCD",
            "DCBBBBBBBBBBBBCD",
            "DCBCCCCCCCCCCBCD",
            "DCBCBBBBBBBBCBCD",
            "DCBCBBBBBBBBCBCD",
            "DCBCCCCCCCCCCBCD",
            "DCBBBBBBBBBBBBCD",
            "DCCCCCCCCCCCCCCD",
            "DDDDDDDDDDDDDDDD",
            "DMMMMMMMMMMMMMMD",
            "DMCCCCCCCCCCCCMD",
            "DMMMMMMMMMMMMMMD",
            "DDDDDDDDDDDDDDDD",
            "................",
            "................",
          ],
          { D: "#0f172a", C: "#38bdf8", B: "#1e3a8a", M: "#1e293b" }
        ),
        stairs: make16x16Png(
          [
            "................",
            "..CCCCCCCCCCCC..",
            "..C..........C..",
            "..C.CCCCCCCC.C..",
            "..C.C......C.C..",
            "..C.C.CCCC.C.C..",
            "..C.C.C..C.C.C..",
            "..C.C.C..C.C.C..",
            "..C.C.CCCC.C.C..",
            "..C.C......C.C..",
            "..C.CCCCCCCC.C..",
            "..C..........C..",
            "..CCCCCCCCCCCC..",
            "................",
            "................",
            "................",
          ],
          { C: "#38bdf8" }
        ),
      },
      entities: [
        {
          label: "Cyber Sentry Drone",
          sprite: make16x16Png(
            [
              "......CCCC......",
              "....CCCCCCCC....",
              "...CCBBBBBBCC...",
              "..CCBRRRRRRBCC..",
              "..CCBRRRRRRBCC..",
              "...CCBBBBBBCC...",
              "....CCCCCCCC....",
              "..CC..CCCC..CC..",
              ".CC....CC....CC.",
              "................",
              "................",
              "................",
              "................",
              "................",
              "................",
              "................",
            ],
            { C: "#94a3b8", B: "#1e293b", R: "#f43f5e" }
          ),
        },
      ],
      musicTrack: {
        ...THEME_MUSIC_PRESETS.scifi,
        bassEnabled: true,
        drumPattern: "march",
      },
    },
  },
  {
    title: "Infernal Caldera Boss Kit",
    description:
      "BOSS THEME PACK: Molten obsidian walls, Flame Shrine, Magma Overlord sprite, and Boss Rush chiptunes.",
    price: 90,
    sprites: {
      tiles: {
        wall: make16x16Png(
          [
            "KKKKKKKKKKKKKKKK",
            "KRRRRRRRRRRRRRRK",
            "KROOOOOOOOOOOORK",
            "KROYYYYYYYYYYORK",
            "KROOOOOOOOOOOORK",
            "KRRRRRRRRRRRRRRK",
            "KKKKKKKKKKKKKKKK",
            "KRRRRRRKKRRRRRRK",
            "KROOOORKKROOOORK",
            "KRRRRRRKKRRRRRRK",
            "KKKKKKKKKKKKKKKK",
            "KRRRRRRRRRRRRRRK",
            "KROOOOOOOOOOOORK",
            "KRRRRRRRRRRRRRRK",
            "KKKKKKKKKKKKKKKK",
            "................",
          ],
          { K: "#18181b", R: "#dc2626", O: "#f97316", Y: "#facc15" }
        ),
        shrine: make16x16Png(
          [
            ".......YY.......",
            "......YYYY......",
            ".....YYOOYY.....",
            ".....YOOOOY.....",
            "......YOOY......",
            ".......YY.......",
            "....SSSSSSSS....",
            "...SSSSSSSSSS...",
            "....SSSSSSSS....",
            ".....SSSSSS.....",
            ".....SSSSSS.....",
            "....SSSSSSSS....",
            "...SSSSSSSSSS...",
            "................",
            "................",
            "................",
          ],
          { Y: "#fef08a", O: "#f97316", S: "#71717a" }
        ),
      },
      entities: [
        {
          label: "Magma Overlord",
          sprite: make16x16Png(
            [
              "..YY........YY..",
              "...YY......YY...",
              "...RRRRRRRRRR...",
              "..RRRRRRRRRRRR..",
              "..RRYYRRRRYYRR..",
              "..RRRRRRRRRRRR..",
              ".RRRRRRRRRRRRRR.",
              "RROORRRRRRRROORR",
              "RROORRRRRRRROORR",
              ".RRRRRRRRRRRRRR.",
              "..RRRRRRRRRRRR..",
              "...RRRR..RRRR...",
              "..OOOO....OOOO..",
              "................",
              "................",
              "................",
            ],
            { R: "#b91c1c", O: "#ea580c", Y: "#fde047" }
          ),
        },
      ],
      musicTrack: {
        ...THEME_MUSIC_PRESETS.magma,
        bassEnabled: true,
        drumPattern: "boss_rush",
      },
    },
  },
  {
    title: "Corsair Shanty & Plunder Pack",
    description:
      "AUDIO + SPRITE PACK: High-seas Pirate Shanty chiptune loop with sub-bassline + Captain Skeleton sprite.",
    price: 25,
    sprites: {
      tiles: {},
      entities: [
        {
          label: "Corsair Captain",
          sprite: make16x16Png(
            [
              "....KKKKKKKK....",
              "..KKKKKKKKKKKK..",
              ".KKKKYYYYYYKKKK.",
              "....WWWWWWWW....",
              "....WKKWWKKW....",
              "....WWWWWWWW....",
              ".....WWWWWW.....",
              "...RRRRRRRRRR...",
              "..RRYYYYYYYYRR..",
              "..RRRRRRRRRRRR..",
              "...RRRR..RRRR...",
              "...KKKK..KKKK...",
              "................",
              "................",
              "................",
              "................",
            ],
            { K: "#18181b", Y: "#facc15", W: "#f4f4f5", R: "#dc2626" }
          ),
        },
      ],
      musicTrack: {
        ...THEME_MUSIC_PRESETS.pirate,
        bassEnabled: true,
        drumPattern: "march",
      },
    },
  },
];
