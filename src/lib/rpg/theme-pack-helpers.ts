import type { RpgFloorMusic } from "./schema";
import { THEME_MUSIC_PRESETS } from "@/lib/audio/music-presets";

export type ThemePackPayload = {
  wall?: string;
  floor?: string;
  stairs?: string;
  chest?: string;
  enemySprite?: string;
  musicTrack?: RpgFloorMusic;
};

const PREFIX = "themepack:";

export function serializeThemePack(payload: ThemePackPayload): string {
  return `${PREFIX}${JSON.stringify(payload)}`;
}

export function parseThemePack(raw?: string | null): ThemePackPayload | null {
  if (!raw || !raw.startsWith(PREFIX)) return null;
  try {
    const parsed = JSON.parse(raw.slice(PREFIX.length));
    if (typeof parsed !== "object" || parsed === null) return null;
    return parsed as ThemePackPayload;
  } catch {
    return null;
  }
}

export const STARTER_THEME_PACKS: {
  id: string;
  name: string;
  priceCoins: number;
  description: string;
  payload: ThemePackPayload;
}[] = [
  {
    id: "builtin-cyber-pack",
    name: "🌌 Neon Cyber Synth Kit",
    priceCoins: 0,
    description: "Free starter bundle: Sci-Fi chiptune loop + plasma chest & alien drone icons.",
    payload: {
      chest: "🔋",
      enemySprite: "🛸",
      musicTrack: THEME_MUSIC_PRESETS.scifi,
    },
  },
  {
    id: "builtin-pirate-pack",
    name: "🏴‍☠️ Cursed Corsair Kit",
    priceCoins: 0,
    description: "Free starter bundle: Swashbuckler shanty loop + treasure barrel & skeleton pirate icons.",
    payload: {
      chest: "🛢️",
      enemySprite: "🏴‍☠️",
      musicTrack: THEME_MUSIC_PRESETS.pirate,
    },
  },
];
