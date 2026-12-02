"use client";

import { useEffect, useRef, useState } from "react";
import { claimDungeonClearReward } from "@/actions/rewards";
import { submitRunScore } from "@/actions/leaderboards";
import { evaluateAndAwardAchievements } from "@/actions/achievements";
import { startBgMusic, stopBgMusic } from "@/lib/audio/music-sequencer";
import { THEME_MUSIC_PRESETS } from "@/lib/audio/music-presets";
import { serializeGhostFrames, type GhostFrame } from "@/lib/rpg/ghost-replay";
import type { FeatureFlagsMap } from "@/lib/feature-flag-defs";
import type { RpgBlueprint, RpgFloor } from "@/lib/rpg/schema";
import { useGameStore } from "@/store/useGameStore";
import { recordGameCompleted } from "@/actions/game-progress";

type Params = {
  gameId?: string;
  isEndless?: boolean;
  isPro?: boolean;
  flags?: FeatureFlagsMap;
  liveBlueprint: RpgBlueprint;
  currentFloor: RpgFloor;
  showHelp: boolean;
  setShowHelp: React.Dispatch<React.SetStateAction<boolean>>;
  showLegend: boolean;
  setShowLegend: React.Dispatch<React.SetStateAction<boolean>>;
};

export function useDungeonEffects({
  gameId,
  isEndless,
  isPro,
  flags,
  liveBlueprint,
  currentFloor,
  showHelp,
  setShowHelp,
  showLegend,
  setShowLegend,
}: Params) {
  const {
    status,
    endlessDepth,
    currentFloorId,
    activeNpcId,
    activeSignId,
    player,
    turnsTaken,
    solvedRiddleIds,
    movePlayer,
    rangedAttack,
    triggerClassSkill,
  } = useGameStore();

  const [rewardState, setRewardState] = useState<{ key: string; message: string } | null>(null);
  const [goldTrail, setGoldTrail] = useState<string[]>([]);
  const claimedForRunRef = useRef<string | null>(null);
  const ghostFramesRef = useRef<GhostFrame[]>([]);

  // Record turn-by-turn positions for Ghost Run Replays
  useEffect(() => {
    if (status === "selecting") {
      ghostFramesRef.current = [];
      return;
    }
    if (status === "playing" && player) {
      if (turnsTaken === 0) {
        ghostFramesRef.current = [{ floorId: currentFloorId, x: player.x, y: player.y }];
      } else {
        ghostFramesRef.current[turnsTaken] = {
          floorId: currentFloorId,
          x: player.x,
          y: player.y,
        };
      }
    }
  }, [status, turnsTaken, currentFloorId, player]);

  useEffect(() => {
    if (!isPro || !player || status !== "playing") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGoldTrail([]);
      return;
    }
    const key = `${currentFloorId}:${player.x},${player.y}`;
    setGoldTrail((prev) => (prev.at(-1) === key ? prev : [...prev.slice(-5), key]));
  }, [isPro, status, currentFloorId, player?.x, player?.y, player]);

  const currentRunKey =
    status === "victory" && (gameId || isEndless)
      ? isEndless
        ? `endless-${endlessDepth}`
        : `game-${gameId}`
      : null;

  useEffect(() => {
    if (!currentRunKey || !player || claimedForRunRef.current === currentRunKey) return;
    claimedForRunRef.current = currentRunKey;
    if (!isEndless && gameId) {
      recordGameCompleted(gameId, turnsTaken);
    }
    claimDungeonClearReward({ gameId, isEndless, endlessDepth }).then((res) => {
      if (res.message) {
        setRewardState({ key: currentRunKey, message: res.message });
      }
    });

    if (flags?.leaderboards_enabled) {
      submitRunScore({
        gameId,
        isEndless,
        heroName: player.name,
        heroClass: player.className,
        heroLevel: player.level,
        turnsTaken,
        depthReached: endlessDepth,
        replayJson: !isEndless ? serializeGhostFrames(ghostFramesRef.current) : undefined,
      });
    }

    evaluateAndAwardAchievements({
      turnsTaken,
      isEndless,
      endlessDepth,
      solvedRiddleCount: solvedRiddleIds.length,
    }).then((ach) => {
      if (ach.newlyUnlockedTitles.length > 0) {
        setRewardState((prev) => ({
          key: currentRunKey,
          message: `${prev?.message ? `${prev.message} • ` : ""}🏆 Trophy Unlocked: ${ach.newlyUnlockedTitles.join(", ")}!`,
        }));
      }
    });
  }, [
    currentRunKey,
    gameId,
    isEndless,
    endlessDepth,
    player,
    turnsTaken,
    flags?.leaderboards_enabled,
    solvedRiddleIds.length,
  ]);

  const activeTrack =
    currentFloor?.musicTrack ?? THEME_MUSIC_PRESETS[liveBlueprint.theme ?? "crypt"];

  useEffect(() => {
    if (status === "playing" && activeTrack) {
      startBgMusic(activeTrack);
    } else {
      stopBgMusic();
    }
    return () => stopBgMusic();
  }, [status, currentFloorId, activeTrack]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setShowHelp((v) => !v);
        return;
      }
      if (e.key === "Escape" && (showHelp || showLegend)) {
        setShowHelp(false);
        setShowLegend(false);
        return;
      }
      if (status !== "playing" || activeNpcId || activeSignId || showHelp || showLegend) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === " ") {
        rangedAttack();
        return;
      }
      if (e.key.toLowerCase() === "q") {
        triggerClassSkill();
        return;
      }
      switch (e.key.toLowerCase()) {
        case "w":
        case "arrowup":
          movePlayer(0, -1);
          break;
        case "s":
        case "arrowdown":
          movePlayer(0, 1);
          break;
        case "a":
        case "arrowleft":
          movePlayer(-1, 0);
          break;
        case "d":
        case "arrowright":
          movePlayer(1, 0);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    status,
    activeNpcId,
    activeSignId,
    showHelp,
    showLegend,
    setShowHelp,
    setShowLegend,
    movePlayer,
    rangedAttack,
    triggerClassSkill,
  ]);

  const rewardMsg =
    rewardState && rewardState.key === currentRunKey ? rewardState.message : null;

  return { goldTrail, rewardMsg };
}
