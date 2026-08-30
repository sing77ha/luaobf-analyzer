"use client";

import { useState } from "react";
import { AnalysisResult } from "@/types/analyzer";
import { StringAnalyzerPanel } from "./StringAnalyzerPanel";
import { PatternScannerPanel } from "./PatternScannerPanel";
import { UrlScannerPanel } from "./UrlScannerPanel";
import { CodeStructurePanel } from "./CodeStructurePanel";
import { ObfuscationScorePanel } from "./ObfuscationScorePanel";
import { SimplificationPanel } from "./SimplificationPanel";

type TabId = "strings" | "patterns" | "urls" | "structure" | "score" | "simplify";

export function ResultsPanel({ result }: { result: AnalysisResult }) {
  const [tab, setTab] = useState<TabId>("score");

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "score", label: "Obfuscation Score" },
    { id: "patterns", label: "Suspicious Patterns", count: result.suspiciousMatches.length },
    { id: "strings", label: "String Analyzer", count: result.strings.length },
    { id: "urls", label: "URL Scanner", count: result.urls.length },
    { id: "structure", label: "Code Structure" },
    { id: "simplify", label: "Simplification" }
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-base-border bg-base-900/30">
      <div className="flex flex-wrap gap-1 border-b border-base-border bg-base-900/60 p-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs transition ${
              tab === t.id ? "bg-base-800 text-signal-cyan" : "text-ink-500 hover:text-ink-100"
            }`}
          >
            {t.label}
            {typeof t.count === "number" && (
              <span className="rounded-full bg-base-700 px-1.5 py-0.5 text-[10px] text-ink-300">{t.count}</span>
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-4">
        {tab === "score" && <ObfuscationScorePanel result={result.obfuscation} />}
        {tab === "patterns" && <PatternScannerPanel matches={result.suspiciousMatches} />}
        {tab === "strings" && <StringAnalyzerPanel strings={result.strings} />}
        {tab === "urls" && <UrlScannerPanel urls={result.urls} />}
        {tab === "structure" && <CodeStructurePanel stats={result.structure} />}
        {tab === "simplify" && <SimplificationPanel simplification={result.simplification} diff={result.diff} />}
      </div>
    </div>
  );
}
