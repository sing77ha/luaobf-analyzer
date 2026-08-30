import { DetectedUrl } from "@/types/analyzer";

const RISK_STYLES: Record<DetectedUrl["risk"], string> = {
  high: "bg-signal-red/15 text-signal-red",
  medium: "bg-signal-amber/15 text-signal-amber",
  low: "bg-base-800 text-ink-500"
};

export function UrlScannerPanel({ urls }: { urls: DetectedUrl[] }) {
  if (urls.length === 0) {
    return (
      <div className="rounded-md border border-base-border bg-base-900/40 p-6 text-center font-mono text-sm text-ink-700">
        No URLs were found in the source, including inside decoded strings.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 rounded-md border border-base-border bg-base-900/40 px-4 py-2.5 font-mono text-xs text-ink-500">
        URLs are shown as data only. LuaObf Analyzer never sends a request to any URL it finds.
      </div>
      <div className="overflow-x-auto rounded-md border border-base-border">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-base-border bg-base-900/60 font-mono text-[11px] uppercase tracking-wide text-ink-500">
              <th className="px-4 py-2.5">URL</th>
              <th className="px-4 py-2.5">Type</th>
              <th className="px-4 py-2.5">Location</th>
              <th className="px-4 py-2.5">Risk</th>
            </tr>
          </thead>
          <tbody>
            {urls.map((u) => (
              <tr key={u.id} className="border-b border-base-border/60 last:border-0 hover:bg-base-900/40">
                <td className="max-w-[320px] px-4 py-2.5 font-mono text-xs text-ink-100">
                  <span className="break-all">{u.url}</span>
                </td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-500">{u.type}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-700">line {u.line}</td>
                <td className="px-4 py-2.5">
                  <span className={`rounded px-2 py-0.5 font-mono text-[11px] ${RISK_STYLES[u.risk]}`}>
                    {u.risk}
                  </span>
                  <div className="mt-1 max-w-[200px] text-[11px] text-ink-700">{u.reason}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
