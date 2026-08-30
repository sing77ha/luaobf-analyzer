import { SuspiciousMatch } from "@/types/analyzer";

const LEVEL_STYLES: Record<SuspiciousMatch["level"], string> = {
  danger: "border-signal-red/30 bg-signal-red/[0.06]",
  warning: "border-signal-amber/30 bg-signal-amber/[0.06]",
  info: "border-base-border bg-base-900/40"
};

const LEVEL_BADGE: Record<SuspiciousMatch["level"], string> = {
  danger: "bg-signal-red/15 text-signal-red",
  warning: "bg-signal-amber/15 text-signal-amber",
  info: "bg-base-800 text-ink-500"
};

export function PatternScannerPanel({ matches }: { matches: SuspiciousMatch[] }) {
  if (matches.length === 0) {
    return (
      <div className="rounded-md border border-base-border bg-base-900/40 p-6 text-center font-mono text-sm text-ink-700">
        No suspicious APIs or dynamic-execution patterns were detected.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {matches.map((m) => (
        <div key={m.id} className={`rounded-md border px-4 py-3 ${LEVEL_STYLES[m.level]}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-semibold text-ink-100">{m.keyword}</span>
              <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${LEVEL_BADGE[m.level]}`}>
                {m.level}
              </span>
            </div>
            <span className="font-mono text-[11px] text-ink-700">
              line {m.line}{m.column ? `:${m.column}` : ""}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-ink-300">{m.description}</p>
          {m.context && (
            <pre className="mt-2 overflow-x-auto rounded bg-base-950/70 px-3 py-1.5 font-mono text-xs text-ink-500">
              {m.context}
            </pre>
          )}
        </div>
      ))}
    </div>
  );
}
