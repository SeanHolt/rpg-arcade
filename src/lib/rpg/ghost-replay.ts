export type GhostFrame = {
  floorId: string;
  x: number;
  y: number;
};

export type GhostReplayData = {
  holderName: string;
  heroClass: string;
  turnsTaken: number;
  frames: GhostFrame[];
};

export function serializeGhostFrames(frames: GhostFrame[]): string {
  return JSON.stringify(frames.slice(0, 400));
}

export function parseGhostFrames(raw?: string | null): GhostFrame[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (f): f is GhostFrame =>
        typeof f === "object" &&
        f !== null &&
        typeof f.floorId === "string" &&
        typeof f.x === "number" &&
        typeof f.y === "number"
    );
  } catch {
    return [];
  }
}

export function getGhostPositionAtTurn(
  ghost: GhostReplayData | null | undefined,
  turn: number,
  currentFloorId: string
): { x: number; y: number } | null {
  if (!ghost || ghost.frames.length === 0) return null;
  const idx = Math.min(Math.max(0, turn), ghost.frames.length - 1);
  const frame = ghost.frames[idx];
  if (!frame || frame.floorId !== currentFloorId) return null;
  return { x: frame.x, y: frame.y };
}
