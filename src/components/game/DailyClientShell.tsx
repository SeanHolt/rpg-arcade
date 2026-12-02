"use client";

import { useEffect, useMemo, useRef } from "react";
import { createDailyBlueprint } from "@/lib/rpg/daily-generator";
import type { FeatureFlagsMap } from "@/lib/feature-flag-defs";
import { submitDailyScore } from "@/actions/daily-challenge";
import { useGameStore } from "@/store/useGameStore";
import { RpgPlayer } from "./RpgPlayer";

type Props = {
  dateKey: string;
  isLoggedIn: boolean;
  isPro: boolean;
  flags: FeatureFlagsMap;
  defaultHeroName?: string | null;
};

export function DailyClientShell({ dateKey, isLoggedIn, isPro, flags, defaultHeroName }: Props) {
  const blueprint = useMemo(() => createDailyBlueprint(dateKey), [dateKey]);
  const status = useGameStore((s) => s.status);
  const player = useGameStore((s) => s.player);
  const turnsTaken = useGameStore((s) => s.turnsTaken);
  const submittedRef = useRef(false);

  useEffect(() => {
    if (status === "selecting") {
      submittedRef.current = false;
    }
    if (status === "victory" && player && !submittedRef.current && isLoggedIn) {
      submittedRef.current = true;
      submitDailyScore({
        heroName: player.name,
        heroClass: player.className,
        heroLevel: player.level,
        turnsTaken,
      });
    }
  }, [status, player, turnsTaken, isLoggedIn]);

  return (
    <RpgPlayer
      blueprint={blueprint}
      authorName="Daily Challenge Engine"
      defaultHeroName={defaultHeroName}
      isLoggedIn={isLoggedIn}
      isPro={isPro}
      flags={flags}
    />
  );
}
