export type RoyalSkinId = "none" | "paladin" | "lich" | "ranger";

export type RoyalSkinOption = {
  id: RoyalSkinId;
  label: string;
  tagline: string;
  fallbackEmoji: string;
  rows: string[];
  palette: Record<string, string>;
};

const SKIN_DEFS: RoyalSkinOption[] = [
  {
    id: "paladin",
    label: "👑 Golden Paladin",
    tagline: "Radiant gilded armor & royal crown",
    fallbackEmoji: "⚜️",
    rows: [
      "....GGGGGGGG....",
      "....GYYGGYYG....",
      "....GGGGGGGG....",
      "...SSSSSSSSSS...",
      "...SBBSSSSBBS...",
      "...SSSSSSSSSS...",
      "..GGGGGGGGGGGG..",
      ".GYYYYGGGGYYYYG.",
      ".GYYYYGGGGYYYYG.",
      ".G.GGGGGGGGGG.G.",
      "...GGGG..GGGG...",
      "...YYYY..YYYY...",
      "...GGGG..GGGG...",
      "..YYYY....YYYY..",
      "................",
      "................",
    ],
    palette: { G: "#f59e0b", Y: "#fef08a", S: "#fde68a", B: "#1e293b" },
  },
  {
    id: "lich",
    label: "🔮 Void Lich",
    tagline: "Arcane amethyst hood & spectral glow",
    fallbackEmoji: "🔮",
    rows: [
      ".....PPPPPP.....",
      "....PPPPPPPP....",
      "...PPPPPPPPPP...",
      "...PPKKKKKKPP...",
      "...PPKCKKCKPP...",
      "...PPKKKKKKPP...",
      "..PPPPPPPPPPPP..",
      ".PPCCPPPPPPCCPP.",
      ".PPCCPPPPPPCCPP.",
      "..PPPPPPPPPPPP..",
      "...PPPPPPPPPP...",
      "....PPPPPPPP....",
      ".....PP..PP.....",
      "....CC....CC....",
      "................",
      "................",
    ],
    palette: { P: "#7e22ce", K: "#09090b", C: "#38bdf8" },
  },
  {
    id: "ranger",
    label: "🌟 Astral Ranger",
    tagline: "Emerald starlight cloak & celestial crest",
    fallbackEmoji: "🌟",
    rows: [
      ".....EEEEEE.....",
      "....EEEEEEEE....",
      "...EEEEEEEEEE...",
      "...SSSSSSSSSS...",
      "...SEESSSSEES...",
      "...SSSSSSSSSS...",
      "..EEEEEEEEEEEE..",
      ".EGEEEEEEEEEEGE.",
      ".EGEEEEEEEEEEGE.",
      "..EEEEEEEEEEEE..",
      "...EEEE..EEEE...",
      "...GGGG..GGGG...",
      "...EEEE..EEEE...",
      "..GGGG....GGGG..",
      "................",
      "................",
    ],
    palette: { E: "#10b981", G: "#fbbf24", S: "#fde68a" },
  },
];

const pngCache = new Map<RoyalSkinId, string>();

export function renderRoyalSkinPng(skinId: RoyalSkinId): string {
  const def = SKIN_DEFS.find((s) => s.id === skinId);
  if (!def) return "🧙";
  if (typeof document === "undefined") return def.fallbackEmoji;

  const cached = pngCache.get(skinId);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");
  if (!ctx) return def.fallbackEmoji;

  for (let y = 0; y < def.rows.length; y++) {
    const row = def.rows[y];
    for (let x = 0; x < row.length; x++) {
      const fill = def.palette[row[x]];
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const pngUrl = canvas.toDataURL("image/png");
  pngCache.set(skinId, pngUrl);
  return pngUrl;
}

export const ROYAL_SKINS = SKIN_DEFS;

export function getRoyalSkinSprite(skinId?: RoyalSkinId): string | undefined {
  if (!skinId || skinId === "none") return undefined;
  return renderRoyalSkinPng(skinId);
}
