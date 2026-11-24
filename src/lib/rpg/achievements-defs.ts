export type AchievementKey =
  | "first_blood"
  | "speedrunner"
  | "riddle_master"
  | "endless_survivor"
  | "abyss_walker"
  | "architect"
  | "veteran_adventurer"
  | "pro_patron";

export type AchievementDef = {
  key: AchievementKey;
  icon: string;
  title: string;
  description: string;
};

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  {
    key: "first_blood",
    icon: "⚔️",
    title: "Dungeon Conqueror",
    description: "Clear your first community dungeon or Endless floor.",
  },
  {
    key: "speedrunner",
    icon: "⚡",
    title: "Lightning Speedrunner",
    description: "Clear a community dungeon in 25 turns or fewer.",
  },
  {
    key: "riddle_master",
    icon: "🧩",
    title: "Ancient Riddle Master",
    description: "Solve an ancient monument riddle during a dungeon run.",
  },
  {
    key: "endless_survivor",
    icon: "🔥",
    title: "Endless Survivor",
    description: "Reach Depth 5 or deeper in Endless Abyss Mode.",
  },
  {
    key: "abyss_walker",
    icon: "🌌",
    title: "Abyss Walker",
    description: "Reach Depth 10 or deeper in Endless Abyss Mode.",
  },
  {
    key: "architect",
    icon: "🏛️",
    title: "Dungeon Architect",
    description: "Publish a custom dungeon in Visual Studio or JSON Studio.",
  },
  {
    key: "veteran_adventurer",
    icon: "🏅",
    title: "Veteran Adventurer",
    description: "Record 5 or more victorious runs on the leaderboards.",
  },
  {
    key: "pro_patron",
    icon: "👑",
    title: "Royal Patron",
    description: "Support the arcade as a Creator Pro member.",
  },
];
