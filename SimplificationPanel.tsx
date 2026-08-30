"use client";

import { useState } from "react";
import { SimplificationResult, DiffLine } from "@/types/analyzer";
import { DiffViewer } from "./DiffViewer";

interface SimplificationPanelProps {
  simplification: SimplificationResult;
  diff: DiffLine[];
}

export function SimplificationPanel({ simplification, diff }: SimplificationPanelProps) {
  const [view, setView] = useState<"simplified" | "diff">("simplified");

  return (
    <div>
      <div className="mb-4 rounded-md border border-base-border bg-base-900/40 px-4 py-2.5 font-mono text-xs text-ink-500">
        The original source is always preserved. Renaming and re-indentation are text-only
        transformations — nothing here is executed.
      </div>

      {simplification.renameMap.length > 0 && (
        <div className="mb-4 overflow-x-auto rounded-md border border-base-border">
          <table className="w-full min-w-[420px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-base-border bg-base-900/60 font-mono text-[11px] uppercase tracking-wide text-ink-500">
                <th className="px-4 py-2">Original name</th>
                <th className="px-4 py-2">Renamed to</th>
                <th className="px-4 py-2">Occurrences</th>
              </tr>
            </thead>
            <tbody>
              {simplification.renameMap.map((r) => (
                <tr key={r.original} className="border-b border-base-border/60 last:border-0">
                  <td className="px-4 py-2 font-mono text-xs text-signal-amber">{r.original}</td>
                  <td className="px-4 py-2 font-mono text-xs text-signal-cyan">{r.renamed}</td>
                  <td className="px-4 py-2 font-mono text-xs text-ink-500">{r.occurrences}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mb-3 flex gap-2">
        <button
          type="button"
          onClick={() => setView("simplified")}
          className={`rounded-md border px-3 py-1.5 font-mono text-xs transition ${
            view === "simplified"
              ? "border-signal-cyan/50 text-signal-cyan"
              : "border-base-border text-ink-500 hover:text-ink-100"
          }`}
        >
          Simplified code
        </button>
        <button
          type="button"
          onClick={() => setView("diff")}
          className={`rounded-md border px-3 py-1.5 font-mono text-xs transition ${
            view === "diff"
              ? "border-signal-cyan/50 text-signal-cyan"
              : "border-base-border text-ink-500 hover:text-ink-100"
          }`}
        >
          Diff vs. original
        </button>
      </div>

      {view === "simplified" ? (
        <pre className="max-h-[520px] overflow-auto rounded-md border border-base-border bg-base-950/60 p-4 font-mono text-xs leading-relaxed text-ink-300">
          {simplification.simplified}
        </pre>
      ) : (
        <div className="max-h-[520px] overflow-auto">
          <DiffViewer diff={diff} />
        </div>
      )}
    </div>
  );
}
