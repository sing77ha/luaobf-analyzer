import { DetectedString } from "@/types/analyzer";

const CONFIDENCE_STYLES: Record<DetectedString["confidence"], string> = {
  high: "bg-signal-red/10 text-signal-red",
  medium: "bg-signal-amber/10 text-signal-amber",
  low: "bg-base-800 text-ink-500"
};

const ENCODING_LABEL: Record<DetectedString["encoding"], string> = {
  base64: "Base64",
  hex: "Hexadecimal",
  escape: "Escape sequence",
  concatenated: "Concatenation",
  plain: "Plain"
};

function truncate(text: string, max = 90): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function StringAnalyzerPanel({ strings }: { strings: DetectedString[] }) {
  if (strings.length === 0) {
    return (
      <div className="rounded-md border border-base-border bg-base-900/40 p-6 text-center font-mono text-sm text-ink-700">
        No encoded, hex, or concatenated strings were detected in this source.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-base-border">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-base-border bg-base-900/60 font-mono text-[11px] uppercase tracking-wide text-ink-500">
            <th className="px-4 py-2.5">Line</th>
            <th className="px-4 py-2.5">Original</th>
            <th className="px-4 py-2.5">Encoding</th>
            <th className="px-4 py-2.5">Decoded value</th>
            <th className="px-4 py-2.5">Confidence</th>
          </tr>
        </thead>
        <tbody>
          {strings.map((s) => (
            <tr key={s.id} className="border-b border-base-border/60 last:border-0 hover:bg-base-900/40">
              <td className="px-4 py-2.5 font-mono text-xs text-ink-700">{s.line}</td>
              <td className="max-w-[220px] px-4 py-2.5 font-mono text-xs text-ink-500">
                <span className="break-all">{truncate(s.raw)}</span>
              </td>
              <td className="px-4 py-2.5 font-mono text-xs text-ink-300">{ENCODING_LABEL[s.encoding]}</td>
              <td className="max-w-[280px] px-4 py-2.5 font-mono text-xs text-signal-cyan">
                <span className="break-all">{s.decoded ? truncate(s.decoded) : "—"}</span>
                {s.note && <div className="mt-0.5 text-ink-700">{s.note}</div>}
              </td>
              <td className="px-4 py-2.5">
                <span className={`rounded px-2 py-0.5 font-mono text-[11px] ${CONFIDENCE_STYLES[s.confidence]}`}>
                  {s.confidence}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
