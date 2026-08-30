import { CodeStructureStats } from "@/types/analyzer";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-base-border bg-base-900/40 px-4 py-3">
      <div className="font-mono text-2xl font-semibold text-ink-100">{value.toLocaleString()}</div>
      <div className="mt-1 font-mono text-[11px] uppercase tracking-wide text-ink-500">{label}</div>
    </div>
  );
}

export function CodeStructurePanel({ stats }: { stats: CodeStructureStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <Stat label="Functions" value={stats.functions} />
      <Stat label="Local variables" value={stats.localVariables} />
      <Stat label="Global references" value={stats.globalReferences} />
      <Stat label="Loops" value={stats.loops} />
      <Stat label="Conditions" value={stats.conditions} />
      <Stat label="String operations" value={stats.stringOperations} />
      <Stat label="Suspicious API calls" value={stats.suspiciousApiCalls} />
      <Stat label="Comment lines" value={stats.commentLines} />
      <Stat label="Non-empty lines" value={stats.nonEmptyLines} />
      <Stat label="Total lines" value={stats.totalLines} />
    </div>
  );
}
