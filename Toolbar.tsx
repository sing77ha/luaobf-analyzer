"use client";

interface ToolbarProps {
  lineCount: number;
  charCount: number;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  onFormat: () => void;
  onClear: () => void;
  onCopy: () => void;
  onDownload: () => void;
}

function ToolbarButton({
  onClick,
  children,
  variant = "default"
}: {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "default" | "primary";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        variant === "primary"
          ? "rounded-md bg-signal-cyan px-4 py-2 font-mono text-xs font-semibold text-base-950 transition hover:brightness-110"
          : "rounded-md border border-base-border px-3.5 py-2 font-mono text-xs text-ink-300 transition hover:border-signal-cyan/40 hover:text-ink-100"
      }
    >
      {children}
    </button>
  );
}

export function Toolbar({
  lineCount,
  charCount,
  isAnalyzing,
  onAnalyze,
  onFormat,
  onClear,
  onCopy,
  onDownload
}: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-border bg-base-900/60 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <ToolbarButton variant="primary" onClick={onAnalyze}>
          {isAnalyzing ? "Analyzing…" : "Analyze"}
        </ToolbarButton>
        <ToolbarButton onClick={onFormat}>Format</ToolbarButton>
        <ToolbarButton onClick={onClear}>Clear</ToolbarButton>
        <ToolbarButton onClick={onCopy}>Copy</ToolbarButton>
        <ToolbarButton onClick={onDownload}>Download</ToolbarButton>
      </div>
      <div className="font-mono text-[11px] text-ink-700">
        {lineCount.toLocaleString()} lines · {charCount.toLocaleString()} chars
      </div>
    </div>
  );
}
