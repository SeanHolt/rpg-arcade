"use client";

type Props = {
  onClose: () => void;
};

export function CombatHelpModal({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[85vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <h3 className="text-base font-bold text-zinc-100">
            📖 Adventurer&apos;s Field Manual &amp; Controls
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Keyboard Controls */}
        <div className="space-y-2 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-emerald-400">
            ⌨️ Keyboard Shortcuts
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
              <span className="font-mono font-bold text-amber-300">W A S D / Arrows</span>
              <p className="mt-0.5 text-zinc-400">
                Move, bump monsters to melee attack, open chests, push blocks, or talk to NPCs.
              </p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
              <span className="font-mono font-bold text-amber-300">Spacebar / Click Enemy</span>
              <p className="mt-0.5 text-zinc-400">
                Fire a ranged shot at enemies within your weapon&apos;s range.
              </p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
              <span className="font-mono font-bold text-amber-300">Q Key</span>
              <p className="mt-0.5 text-zinc-400">
                Activate your class signature skill (subject to cooldown).
              </p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
              <span className="font-mono font-bold text-amber-300">? / Esc</span>
              <p className="mt-0.5 text-zinc-400">
                Toggle this Field Manual open or close active popups.
              </p>
            </div>
          </div>
        </div>

        {/* Elemental Effects */}
        <div className="space-y-2 border-t border-zinc-800 pt-3 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-amber-300">
            ✨ Elemental Status Effects
          </h4>
          <ul className="space-y-1.5 text-zinc-300">
            <li className="rounded bg-zinc-950 px-3 py-1.5">
              🔥 <strong>Fire (Burn):</strong> Deals 3 damage per turn for 3 turns.
            </li>
            <li className="rounded bg-zinc-950 px-3 py-1.5">
              ❄️ <strong>Ice (Freeze):</strong> Target skips its next counter-attack or turn.
            </li>
            <li className="rounded bg-zinc-950 px-3 py-1.5">
              🧪 <strong>Venom (Poison):</strong> Deals 2 damage per turn for 4 turns.
            </li>
          </ul>
        </div>

        {/* Dungeon Mechanics */}
        <div className="space-y-2 border-t border-zinc-800 pt-3 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-cyan-300">
            🧩 Dungeon Secrets, Traps &amp; Allies
          </h4>
          <ul className="space-y-1.5 text-zinc-300">
            <li className="rounded bg-zinc-950 px-3 py-1.5">
              🧱 <strong>Cracked Walls:</strong> Walk into subtly cracked walls to smash open secret passages.
            </li>
            <li className="rounded bg-zinc-950 px-3 py-1.5">
              ⚙️ <strong>Floor Traps:</strong> Spikes, Poison Vents &amp; Lava Cracks deal hazard damage—wearing <strong>Boots</strong> halves damage and blocks trap statuses.
            </li>
            <li className="rounded bg-zinc-950 px-3 py-1.5">
              📦 <strong>Puzzles &amp; Signs:</strong> Push blocks onto 🔘 plates or flip 🕹️ levers to unlock 🚧 gates, and read 📜 signs for lore &amp; riddle rewards.
            </li>
            <li className="rounded bg-zinc-950 px-3 py-1.5">
              🐾 <strong>Companions:</strong> Walk onto friendly pets to recruit them—Strikers attack adjacent foes and Healers restore HP each turn.
            </li>
          </ul>
        </div>

        <div className="flex justify-end border-t border-zinc-800 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
