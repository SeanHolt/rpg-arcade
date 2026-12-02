"use client";

import { useEffect, useRef, useState } from "react";
import type { RpgBlueprint } from "@/lib/rpg/schema";
import { getRoyalSkinSprite, type RoyalSkinId } from "@/lib/rpg/royal-skins";
import { getGhostPositionAtTurn, type GhostReplayData } from "@/lib/rpg/ghost-replay";
import type { FeatureFlagsMap } from "@/lib/feature-flag-defs";
import { useGameStore } from "@/store/useGameStore";
import { HeroSelectScreen } from "./HeroSelectScreen";
import { DungeonGrid } from "./DungeonGrid";
import { GameSidebar } from "./GameSidebar";
import { NpcInteractionModal } from "./NpcInteractionModal";
import { ResumeSaveBanner, type SavedRunData } from "./SaveRunControls";
import { SignRiddleModal } from "./SignRiddleModal";
import { WeatherOverlay } from "./WeatherOverlay";
import { CombatHelpModal } from "./CombatHelpModal";
import { MapLegendModal } from "./MapLegendModal";
import { GameHudHeader } from "./GameHudHeader";
import { RunOutcomeOverlay } from "./RunOutcomeOverlay";
import { TouchControlPad } from "./TouchControlPad";
import { useDungeonEffects } from "./useDungeonEffects";
import { BossTauntBanner } from "./BossTauntBanner";
import { OverworldMapScreen } from "./OverworldMapScreen";
import { useOverworldCampaign } from "./useOverworldCampaign";

type RpgPlayerProps = {
    gameId?: string;
    blueprint: RpgBlueprint;
    authorName: string;
    isEndless?: boolean;
    isLoggedIn?: boolean;
    isPro?: boolean;
    savedRun?: SavedRunData;
    ghostRun?: GhostReplayData | null;
    flags?: FeatureFlagsMap;
    defaultHeroName?: string | null;
};

export function RpgPlayer({
    gameId,
    blueprint,
    authorName,
    isEndless,
    isPro,
    savedRun,
    ghostRun,
    isLoggedIn,
    flags,
    defaultHeroName,
}: RpgPlayerProps) {
    const {
        blueprint: activeBlueprint,
        status,
        endlessDepth,
        currentFloorId,
        activeNpcId,
        player,
        enemiesByFloor,
        usedShrines,
        openedChests,
        exploredTiles,
        potions,
        gearBag,
        logs,
        activeQuests,
        completedQuestIds,
        turnsTaken,
        brokenWalls,
        activeSignId,
        blockPositions,
        pulledLevers,
        solvedRiddleIds,
        activeCompanion,
        initGame,
        startRun,
        restoreSnapshot,
        descendEndlessDepth,
        resetGame,
        rangedAttack,
        usePotion,
        equipGear,
        sellGear,
        closeNpcDialogue,
        buyShopItem,
        acceptQuest,
        claimQuestReward,
        closeSignModal,
        answerSignRiddle,
    } = useGameStore();

    const initKey = `${gameId ?? blueprint.title}:${Boolean(isEndless)}`;
    const initializedKeyRef = useRef<string | null>(null);
    useEffect(() => {
        if (initializedKeyRef.current === initKey) return;
        initializedKeyRef.current = initKey;
        initGame(blueprint, isEndless, flags);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initKey, initGame]);

    const [activeSkin, setActiveSkin] = useState<RoyalSkinId>("none");
    const [showHelp, setShowHelp] = useState(false);
    const [showLegend, setShowLegend] = useState(false);
    const [showGhost, setShowGhost] = useState(true);

    const liveBlueprint = activeBlueprint ?? blueprint;
    const currentFloor =
        liveBlueprint.floors.find((f) => f.id === currentFloorId) ?? liveBlueprint.floors.at(0)!;

    const { goldTrail, rewardMsg } = useDungeonEffects({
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
    });
    const {
        hasOverworld,
        overworld,
        inWorldMap,
        currentNodeId,
        clearedNodeIds,
        collectedRelics,
        enterNode,
        returnToWorldMap,
    } = useOverworldCampaign(liveBlueprint);
    if (status === "selecting") {
        return (
            <div>
                {gameId && savedRun && flags?.mid_run_saves === true && (
                    <ResumeSaveBanner
                        gameId={gameId}
                        savedRun={savedRun}
                        onResume={(snap) => restoreSnapshot(snap)}
                        isLoggedIn={isLoggedIn}
                    />
                )}
                <HeroSelectScreen
                    defaultHeroName={defaultHeroName}
                    blueprint={blueprint}
                    authorName={authorName}
                    isPro={isPro}
                    onStart={(classId, customName, skinId) => {
                        setActiveSkin(skinId ?? "none");
                        startRun(classId, customName);
                    }}
                />
            </div>
        );
    }

    if (!player) {
        return <div className="h-96 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900" />;
    }
    if (inWorldMap && overworld) {
        return (
            <OverworldMapScreen
                overworld={overworld}
                heroName={player.name}
                heroSprite={player.sprite}
                heroHp={player.hp}
                heroMaxHp={player.maxHp}
                heroLevel={player.level}
                heroGold={player.gold}
                currentNodeId={currentNodeId}
                clearedNodeIds={clearedNodeIds}
                collectedRelics={collectedRelics}
                onEnterNode={enterNode}
            />
        );
    }
    const livingEnemies = (enemiesByFloor[currentFloor.id] ?? []).filter((e) => e.currentHp > 0);
    const activeNpc = (currentFloor.npcs ?? []).find((n) => n.id === activeNpcId);
    const activeSign = (currentFloor.signs ?? []).find((s) => s.id === activeSignId);
    const royalSprite = isPro ? getRoyalSkinSprite(activeSkin) : undefined;
    const effectivePlayer = royalSprite
        ? { ...player, sprite: royalSprite, spriteFrame2: undefined }
        : player;
    const ghostPos = showGhost
        ? getGhostPositionAtTurn(ghostRun, turnsTaken, currentFloor.id)
        : null;

    return (
        <div className="space-y-6">
            {activeNpc && (
                <NpcInteractionModal
                    npc={activeNpc}
                    playerGold={player.gold}
                    activeQuest={activeQuests.find((q) => q.questId === activeNpc.quest?.id)}
                    isQuestCompleted={Boolean(
                        activeNpc.quest && completedQuestIds.includes(activeNpc.quest.id)
                    )}
                    onAcceptQuest={() => acceptQuest(activeNpc.id)}
                    onClaimQuest={(questId) => claimQuestReward(questId)}
                    onBuyItem={(itemId) => buyShopItem(activeNpc.id, itemId)}
                    onClose={closeNpcDialogue}
                />
            )}

            {activeSign && (
                <SignRiddleModal
                    sign={activeSign}
                    isSolved={solvedRiddleIds.includes(activeSign.id)}
                    onAnswer={(idx) => answerSignRiddle(activeSign.id, idx)}
                    onClose={closeSignModal}
                />
            )}

            {showHelp && <CombatHelpModal onClose={() => setShowHelp(false)} />}
            {showLegend && <MapLegendModal onClose={() => setShowLegend(false)} />}
            {hasOverworld && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-800/50 bg-emerald-950/30 px-4 py-2 text-xs">
                    <span className="font-semibold text-emerald-300">
                        🗺️ Campaign Region: {currentFloor.name}
                    </span>
                    <button
                        type="button"
                        onClick={returnToWorldMap}
                        className="rounded-lg border border-emerald-600/60 bg-emerald-900/50 px-3 py-1 font-semibold text-emerald-100 hover:bg-emerald-800/60"
                    >
                        ← Return to World Map
                    </button>
                </div>
            )}
            <GameHudHeader
                gameId={gameId}
                isEndless={isEndless}
                isLoggedIn={isLoggedIn}
                flags={flags}
                authorName={authorName}
                liveBlueprint={liveBlueprint}
                currentFloor={currentFloor}
                ghostHolderName={ghostRun?.holderName}
                showGhost={showGhost}
                onToggleGhost={() => setShowGhost((v) => !v)}
                onOpenLegend={() => setShowLegend(true)}
                onOpenHelp={() => setShowHelp(true)}
            />

            <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
                <div className="flex flex-col items-center">
                    <div className="relative flex w-full items-start justify-start overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-6">
                        {(status === "victory" || status === "defeat") && (
                            <RunOutcomeOverlay
                                status={status}
                                isEndless={isEndless}
                                endlessDepth={endlessDepth}
                                turnsTaken={turnsTaken}
                                dungeonTitle={liveBlueprint.title}
                                playerName={player.name}
                                playerLevel={player.level}
                                rewardMsg={rewardMsg}
                                onDescend={descendEndlessDepth}
                                onReset={resetGame}
                            />
                        )}

                        <div className="relative mx-auto w-fit">
                            <DungeonGrid
                                floor={currentFloor}
                                themeId={liveBlueprint.theme}
                                customSprites={liveBlueprint.customSprites}
                                fogOfWar={Boolean(liveBlueprint.fogOfWar)}
                                exploredTiles={exploredTiles}
                                player={effectivePlayer}
                                enemies={livingEnemies}
                                openedChests={openedChests}
                                usedShrines={usedShrines}
                                brokenWalls={brokenWalls}
                                blockPositions={blockPositions}
                                pulledLevers={pulledLevers}
                                goldTrail={goldTrail}
                                activeCompanion={activeCompanion}
                                ghostPos={ghostPos}
                                onAttackEnemy={(enemyId) => rangedAttack(enemyId)}
                            />
                            <WeatherOverlay weather={currentFloor.weather} />
                        </div>
                    </div>

                    <TouchControlPad />
                    <BossTauntBanner
                        player={player}
                        allFloorEnemies={enemiesByFloor[currentFloor.id] ?? []}
                    />
                </div>

                <GameSidebar
                    player={player}
                    enemies={livingEnemies}
                    potions={potions}
                    gearBag={gearBag}
                    activeQuests={activeQuests}
                    logs={logs}
                    onUsePotion={usePotion}
                    onEquipGear={equipGear}
                    onSellGear={sellGear}
                />
            </div>
        </div>
    );
}
