import { DiffLine } from "@/types/analyzer";

export function DiffViewer({ diff }: { diff: DiffLine[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-base-border bg-base-950/60 font-mono text-xs">
      {diff.map((line, idx) => (
        <div
          key={idx}
          className={`flex ${
            line.type === "add"
              ? "bg-signal-cyan/[0.06]"
              : line.type === "remove"
              ? "bg-signal-red/[0.06]"
              : ""
          }`}
        >
          <span className="w-10 shrink-0 select-none border-r border-base-border/60 px-2 py-0.5 text-right text-ink-700">
            {line.originalLine ?? ""}
          </span>
          <span className="w-10 shrink-0 select-none border-r border-base-border/60 px-2 py-0.5 text-right text-ink-700">
            {line.newLine ?? ""}
          </span>
          <span
            className={`px-2 py-0.5 ${
              line.type === "add" ? "text-signal-cyan" : line.type === "remove" ? "text-signal-red" : "text-ink-500"
            }`}
          >
            {line.type === "add" ? "+" : line.type === "remove" ? "-" : " "}
          </span>
          <pre className="whitespace-pre-wrap break-all px-1 py-0.5 text-ink-300">{line.text || " "}</pre>
        </div>
      ))}
    </div>
  );
}
