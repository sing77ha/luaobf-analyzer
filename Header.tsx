import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-base-border bg-base-950/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-signal-cyan/30 bg-signal-cyan/10">
            <span className="h-2 w-2 rounded-full bg-signal-cyan" />
          </span>
          <span className="font-mono text-sm font-semibold tracking-tight text-ink-100">
            LuaObf<span className="text-signal-cyan">Analyzer</span>
          </span>
        </Link>
        <nav className="flex items-center gap-5 font-mono text-xs text-ink-500">
          <Link href="/analyzer" className="rounded border border-base-border px-3 py-1.5 text-ink-100 transition hover:border-signal-cyan/50 hover:text-signal-cyan">
            Open Analyzer
          </Link>
        </nav>
      </div>
    </header>
  );
}
