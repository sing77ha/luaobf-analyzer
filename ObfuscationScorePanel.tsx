import { ObfuscationScoreResult } from "@/types/analyzer";

const BAND_COLOR: Record<ObfuscationScoreResult["band"], string> = {
  minimal: "#4FD6BE",
  light: "#4FD6BE",
  moderate: "#E8A23D",
  heavy: "#E8A23D",
  extreme: "#E1524B"
};

const BAND_LABEL: Record<ObfuscationScoreResult["band"], string> = {
  minimal: "Minimal",
  light: "Light",
  moderate: "Moderate",
  heavy: "Heavy",
  extreme: "Extreme"
};

function Gauge({ score, color, band }: { score: number; color: string; band: ObfuscationScoreResult["band"] }) {
  const radius = 70;
  const circumference = Math.PI * radius; // half circle
  const offset = circumference * (1 - score / 100);
  const tickCount = 10;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 110" className="w-full max-w-[240px]">
        {Array.from({ length: tickCount + 1 }).map((_, i) => {
          const angle = Math.PI - (i / tickCount) * Math.PI;
          const x1 = 90 + Math.cos(angle) * 78;
          const y1 = 100 - Math.sin(angle) * 78;
          const x2 = 90 + Math.cos(angle) * 84;
          const y2 = 100 - Math.sin(angle) * 84;
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#2B3441" strokeWidth={2} />
          );
        })}
        <path
          d={`M 20 100 A ${radius} ${radius} 0 0 1 160 100`}
          fill="none"
          stroke="#1E2530"
          strokeWidth={12}
          strokeLinecap="round"
        />
        <path
          d={`M 20 100 A ${radius} ${radius} 0 0 1 160 100`}
          fill="none"
          stroke={color}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease, stroke 0.3s ease" }}
        />
        <text x="90" y="88" textAnchor="middle" className="font-mono" fontSize="30" fill="#E9ECF2" fontWeight={600}>
          {score}
        </text>
        <text x="90" y="104" textAnchor="middle" className="font-mono" fontSize="10" fill="#7A8699">
          / 100
        </text>
      </svg>
      <span
        className="mt-1 rounded-full px-3 py-1 font-mono text-xs font-semibold"
        style={{ backgroundColor: `${color}22`, color }}
      >
        {BAND_LABEL[band]}
      </span>
    </div>
  );
}

export function ObfuscationScorePanel({ result }: { result: ObfuscationScoreResult }) {
  const color = BAND_COLOR[result.band];

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 items-center gap-6 rounded-md border border-base-border bg-base-900/40 p-6 sm:grid-cols-[240px_1fr]">
        <Gauge score={result.score} color={color} band={result.band} />
        <p className="text-sm leading-relaxed text-ink-300">
          This score is a <span className="text-ink-100">heuristic estimate</span> built from naming
          patterns, string density, nesting depth, encoded constants, control-flow complexity, and
          dynamic-execution signals. It is meant to help you prioritize review — it does not identify
          which obfuscator (if any) produced the code, and it cannot guarantee complete deobfuscation.
        </p>
      </div>

      <div className="space-y-2.5">
        {result.factors.map((factor) => (
          <div key={factor.label} className="rounded-md border border-base-border bg-base-900/40 px-4 py-3">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-ink-100">{factor.label}</span>
              <span className="font-mono text-xs text-ink-500">{Math.round(factor.score)} / 100</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-base-800">
              <div
                className="h-full rounded-full bg-signal-cyan"
                style={{ width: `${Math.round(factor.score)}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-ink-500">{factor.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
