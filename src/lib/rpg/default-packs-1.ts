import type { PackSpritesPayload } from "./pack-schema";
import { make16x16Png } from "./png-encoder";

export type SeedAssetPackDef = {
  title: string;
  description: string;
  price: number;
  sprites: PackSpritesPayload;
};

export const DEFAULT_PACKS_PART_1: SeedAssetPackDef[] = [
  {
    title: "Mossy Ruins Starter Tileset",
    description:
      "FREE TILESET PACK: Overgrown stone walls, ancient floor flagstones, and gilded treasure chests.",
    price: 0,
    sprites: {
      tiles: {
        wall: make16x16Png(
          [
            "SSSSSSSSSSSSSSSS",
            "SLLLLLLSSLLLLLLS",
            "SLMMMMMSSMMMMMMS",
            "SLLLLMMSSLLLLLLS",
            "SSSSSSSSSSSSSSSS",
            "SMMMSSSSLLLLLLSS",
            "SMMMSSSSLLMMMMSS",
            "SSSSSSSSSSSSSSSS",
            "SLLLLLLSSMMMMMMS",
            "SLMMMMMSSMMGGGMS",
            "SLLLLLLSSMMMMMMS",
            "SSSSSSSSSSSSSSSS",
            "SMMMSSSSLLLLLLSS",
            "SMMMSSSSLLLLLLSS",
            "SSSSSSSSSSSSSSSS",
            "SSSSSSSSSSSSSSSS",
          ],
          { S: "#334155", L: "#64748b", M: "#475569", G: "#22c55e" }
        ),
        floor: make16x16Png(
          [
            "................",
            ".DDDDDDDDDDDDDD.",
            ".DMMMMMMMMMMMMD.",
            ".DMMMMMMMMMMMMD.",
            ".DMMMMGMMMMMMMD.",
            ".DMMMMMMMMMMMMD.",
            ".DMMMMMMMMMMMMD.",
            ".DDDDDDDDDDDDDD.",
            ".DDDDDDDDDDDDDD.",
            ".DMMMMMMMMMMMMD.",
            ".DMMMMMMMMMMMMD.",
            ".DMMMMMMMMMGMMD.",
            ".DMMMMMMMMMMMMD.",
            ".DMMMMMMMMMMMMD.",
            ".DDDDDDDDDDDDDD.",
            "................",
          ],
          { D: "#1e293b", M: "#273549", G: "#15803d" }
        ),
        chest: make16x16Png(
          [
            "................",
            "................",
            "...BBBBBBBBBB...",
            "..BWWWWWWWWWWB..",
            "..BWGGGGGGGGWB..",
            "..BWWWWWWWWWWB..",
            "..BBBBBBBBBBBB..",
            "..BWBBBBBBBBWB..",
            "..BWBYYYYYYBWB..",
            "..BWBYKKKKYBWB..",
            "..BWBYYYYYYBWB..",
            "..BWBBBBBBBBWB..",
            "..BBBBBBBBBBBB..",
            "................",
            "................",
            "................",
          ],
          { B: "#451a03", W: "#92400e", G: "#f59e0b", Y: "#fde047", K: "#09090b" }
        ),
      },
      entities: [],
    },
  },
  {
    title: "Abyssal Bestiary Sprite Pack",
    description:
      "SPRITE-ONLY PACK: 2 hand-crafted 16x16 pixel monsters (Emerald Slime King & Shadow Imp).",
    price: 35,
    sprites: {
      tiles: {},
      entities: [
        {
          label: "Emerald Slime King",
          sprite: make16x16Png(
            [
              "......YYYY......",
              ".....YGGGGY.....",
              "....GGGGGGGG....",
              "...GGGGGGGGGG...",
              "..GGGGGGGGGGGG..",
              ".GGGGWWGGGGWWGG.",
              ".GGGGWKGGGGWKGG.",
              ".GGGGGGGGGGGGGG.",
              "GGGGGGGGGGGGGGGG",
              "GGGGGGKKKKGGGGGG",
              "GGGGGGGGGGGGGGGG",
              ".GGGGGGGGGGGGGG.",
              "..GGGGGGGGGGGG..",
              "................",
              "................",
              "................",
            ],
            { G: "#10b981", Y: "#facc15", W: "#ffffff", K: "#09090b" }
          ),
        },
        {
          label: "Shadow Imp",
          sprite: make16x16Png(
            [
              "...RR......RR...",
              "....RR....RR....",
              "....PPPPPPPP....",
              "...PPPPPPPPPP...",
              "...PPYYPPYYPP...",
              "...PPPPPPPPPP...",
              "....PPPPPPPP....",
              "..PPPPPPPPPPPP..",
              ".PP.PPPPPPPP.PP.",
              "....PPPPPPPP....",
              ".....PP..PP.....",
              "....PP....PP....",
              "................",
              "................",
              "................",
              "................",
            ],
            { P: "#6b21a8", R: "#ef4444", Y: "#fde047" }
          ),
        },
      ],
    },
  },
];
