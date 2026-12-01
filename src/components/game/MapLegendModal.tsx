"use client";

type LegendEntry = {
  icon: string;
  name: string;
  description: string;
};

const LEGEND_SECTIONS: { title: string; colorClass: string; items: LegendEntry[] }[] = [
  {
    title: "Dungeon Tiles & Navigation",
    colorClass: "text-emerald-400",
    items: [
      {
        icon: "🪜",
        name: "Stairway",
        description: "Ascend or descend to the connected dungeon floor.",
      },
      {
        icon: "✨",
        name: "Healing Shrine",
        description: "Single-use sacred altar that restores full HP.",
      },
      {
        icon: "🌀",
        name: "Portal Rune",
        description: "Teleports you instantly to its linked destination rune.",
      },
      {
        icon: "▪",
        name: "Unexplored Fog",
        description: "Hidden area revealed as your hero moves closer.",
      },
    ],
  },
  {
    title: "Puzzles & Secrets",
    colorClass: "text-amber-300",
    items: [
      {
        icon: "🧱",
        name: "Cracked Secret Wall",
        description: "Walk into it to smash open a hidden passage.",
      },
      {
        icon: "📜",
        name: "Lore Sign / Riddle",
        description: "Step onto it to read clues or solve a riddle for Gold & XP.",
      },
      {
        icon: "📦",
        name: "Push-Block",
        description: "Walk against it to slide it onto a Pressure Plate.",
      },
      {
        icon: "🔘",
        name: "Pressure Plate",
        description: "Hold down with a Push-Block (or your hero) to power a Gate.",
      },
      {
        icon: "🕹️",
        name: "Wall Lever",
        description: "Walk into it to toggle connected Puzzle Gates ON/OFF.",
      },
      {
        icon: "🚧 / 🔓",
        name: "Puzzle Gate",
        description: "Sealed barrier that unlocks when its linked plates/levers are active.",
      },
    ],
  },
  {
    title: "Traps & Hazards",
    colorClass: "text-red-400",
    items: [
      {
        icon: "⚙️",
        name: "Spike Trap",
        description: "Pierces for physical damage when stepped on (Boots halve damage).",
      },
      {
        icon: "🧪",
        name: "Poison Vent",
        description: "Deals damage and inflicts Venom (damage over time).",
      },
      {
        icon: "🌋",
        name: "Lava Crack",
        description: "Scorches for damage and inflicts Fire Burn.",
      },
    ],
  },
  {
    title: "Treasures & Companions",
    colorClass: "text-cyan-300",
    items: [
      {
        icon: "🧰",
        name: "Treasure Chest",
        description: "Walk into it to loot Gold, Potions, or equippable Gear.",
      },
      {
        icon: "🐺 / 🧚",
        name: "Recruitable Companion",
        description: "Step onto a pet to recruit them—Strikers attack foes; Healers mend HP.",
      },
    ],
  },
];

type Props = {
  onClose: () => void;
};

export function MapLegendModal({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[85vh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-zinc-100">🗺️ Dungeon Map Icon Legend</h3>
            <p className="text-xs text-zinc-400">
              Reference guide for every tile, hazard, puzzle, and interactive object on the grid.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {LEGEND_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-2">
              <h4 className={`text-xs font-bold uppercase tracking-wider ${section.colorClass}`}>
                {section.title}
              </h4>
              <div className="grid gap-2 sm:grid-cols-2">
                {section.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-start gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-base">
                      {item.icon}
                    </span>
                    <div>
                      <div className="font-bold text-zinc-100">{item.name}</div>
                      <p className="mt-0.5 leading-relaxed text-zinc-400">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-zinc-800 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            Close Legend
          </button>
        </div>
      </div>
    </div>
  );
}
