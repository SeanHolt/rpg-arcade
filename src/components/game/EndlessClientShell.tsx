"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import { createEndlessBlueprint } from "@/lib/rpg/endless-generator";
import {
  applyEndlessMutatorsToBlueprint,
  generateRandomSeedCode,
  type EndlessMutatorId,
} from "@/lib/rpg/endless-mutators";
import type { RpgBlueprint } from "@/lib/rpg/schema";
import type { FeatureFlagsMap } from "@/lib/feature-flag-defs";
import { useGameStore } from "@/store/useGameStore";
import { EndlessMutatorBar } from "./EndlessMutatorBar";
import { RpgPlayer } from "./RpgPlayer";
import { ENDLESS_SAVE_KEY, type SavedRunData } from "./SaveRunControls";

type Props = {
  isLoggedIn: boolean;
  cloudSave?: SavedRunData;
  flags?: FeatureFlagsMap;
  isPro?: boolean;
  defaultHeroName?: string | null;
};

export function EndlessClientShell({ isLoggedIn, cloudSave, flags, isPro, defaultHeroName }: Props) {
  const [baseBlueprint, setBaseBlueprint] = useState<RpgBlueprint | null>(null);
  const [savedRun, setSavedRun] = useState<SavedRunData | undefined>(cloudSave);
  const [seed, setSeed] = useState<string>(() => generateRandomSeedCode());
  const [activeMutators, setActiveMutators] = useState<EndlessMutatorId[]>([]);

  const status = useGameStore((s) => s.status);

  useEffect(() => {
    startTransition(() => {
      setBaseBlueprint(createEndlessBlueprint());
      if (!isLoggedIn) {
        const raw = localStorage.getItem(ENDLESS_SAVE_KEY);
        if (raw) {
          try {
            setSavedRun(JSON.parse(raw));
          } catch {
            localStorage.removeItem(ENDLESS_SAVE_KEY);
          }
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleMutator = (id: EndlessMutatorId) => {
    setActiveMutators((prev) => {
      if (prev.includes(id)) {
        return prev.filter((m) => m !== id);
      }
      // Creator Pro players can stack multiple mutators; free players can run 1 at a time
      return isPro ? [...prev, id] : [id];
    });
  };

  const configuredBlueprint = useMemo(() => {
    if (!baseBlueprint) return null;
    return applyEndlessMutatorsToBlueprint(baseBlueprint, seed, activeMutators);
  }, [baseBlueprint, seed, activeMutators]);

  if (!configuredBlueprint) {
    return <div className="h-96 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900" />;
  }

  return (
    <div>
      {status === "selecting" && (
        <EndlessMutatorBar
          seed={seed}
          onChangeSeed={setSeed}
          activeMutators={activeMutators}
          onToggleMutator={handleToggleMutator}
          isPro={isPro}
        />
      )}

      <RpgPlayer
        blueprint={configuredBlueprint}
        authorName="Procedural Dungeon Engine"
        isEndless
        isPro={isPro}
        isLoggedIn={isLoggedIn}
        defaultHeroName={defaultHeroName}
        savedRun={savedRun}
        flags={flags}
      />
    </div>
  );
}
