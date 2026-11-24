export type RoyalSkinId = "none" | "paladin" | "lich" | "ranger";

export type RoyalSkinOption = {
  id: RoyalSkinId;
  label: string;
  tagline: string;
  sprite: string;
};

function makePixelSvg(rows: string[], palette: Record<string, string>): string {
  const rects: string[] = [];
  rows.forEach((row, y) => {
    row.split("").forEach((ch, x) => {
      const fill = palette[ch];
      if (fill) {
        rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`);
      }
    });
  });
  const svg = `<svg xmlns="http://w3.org" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects.join("")}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const ROYAL_SKINS: RoyalSkinOption[] = [
  {
    id: "paladin",
    label: "👑 Golden Paladin",
    tagline: "Radiant gilded armor & royal crown",
    sprite: makePixelSvg(
      [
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
      { G: "#f59e0b", Y: "#fef08a", S: "#fde68a", B: "#1e293b" }
    ),
  },
  {
    id: "lich",
    label: "🔮 Void Lich",
    tagline: "Arcane amethyst hood & spectral glow",
    sprite: makePixelSvg(
      [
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
      { P: "#7e22ce", K: "#09090b", C: "#38bdf8" }
    ),
  },
  {
    id: "ranger",
    label: "🌟 Astral Ranger",
    tagline: "Emerald starlight cloak & celestial crest",
    sprite: makePixelSvg(
      [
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
      { E: "#10b981", G: "#fbbf24", S: "#fde68a" }
    ),
  },
];

export function getRoyalSkinSprite(skinId?: RoyalSkinId): string | undefined {
  if (!skinId || skinId === "none") return undefined;
  return ROYAL_SKINS.find((s) => s.id === skinId)?.sprite;
}
