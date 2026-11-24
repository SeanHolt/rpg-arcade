"use client";

import { useState } from "react";
import { useEditorStore } from "@/store/useEditorStore";
import {
  validateDungeonBlueprint,
  type ValidationReport,
} from "@/lib/rpg/dungeon-validator";

export function DungeonValidatorCard() {
  const { blueprint } = useEditorStore();
  const [report, setReport] = useState<ValidationReport | null>(null);

  const runCheck = () => {
    setReport(validateDungeonBlueprint(blueprint));
  };

  return (
    <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold uppercase text-zinc-300">
          🔍 Pathfinding &amp; Balance Check
        </h3>
        <button
          type="button"
          onClick={runCheck}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
        >
          Verify Dungeon
        </button>
      </div>

      {!report ? (
        <p className="text-zinc-500">
          Runs a BFS reachability audit across all floors, portals, secret walls, puzzle gates, and boss stats.
        </p>
      ) : (
        <div className="space-y-2">
          <div
            className={`rounded-lg border px-3 py-1.5 font-bold ${
              report.score === "Ready to Publish"
                ? "border-emerald-700 bg-emerald-950/60 text-emerald-200"
                : report.score === "Needs Attention"
                  ? "border-amber-700 bg-amber-950/60 text-amber-200"
                  : "border-red-700 bg-red-950/60 text-red-200"
            }`}
          >
            Status: {report.score}
          </div>

          <ul className="space-y-1.5">
            {report.findings.map((f, idx) => (
              <li
                key={idx}
                className={`rounded bg-zinc-950 px-2.5 py-1.5 leading-relaxed ${
                  f.level === "error"
                    ? "text-red-300"
                    : f.level === "warning"
                      ? "text-amber-300"
                      : "text-emerald-300"
                }`}
              >
                {f.level === "error" ? "❌ " : f.level === "warning" ? "⚠️ " : "✅ "}
                {f.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
