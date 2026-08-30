import Link from "next/link";
import { Header } from "@/components/Header";
import { FeatureCard } from "@/components/FeatureCard";

const FEATURES = [
  { index: "01", title: "Static Analysis", description: "Reads source as text and tokens only. Nothing is ever executed, evaluated, or run." },
  { index: "02", title: "String Detection", description: "Flags base64, hex, escape-sequence, and concatenated strings, and shows a safe decoded preview." },
  { index: "03", title: "URL Detection", description: "Surfaces literal and reconstructed URLs as data only — nothing is ever fetched automatically." },
  { index: "04", title: "Obfuscation Indicators", description: "A 0–100 heuristic score built from naming, entropy, nesting, and dynamic-execution signals." },
  { index: "05", title: "Code Formatting", description: "Re-indents blocks and reports function, loop, branch, and variable counts at a glance." },
  { index: "06", title: "Safe Simplification", description: "Renames auto-generated-looking locals and annotates findings, with a full diff against the original." }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-base-950">
      <Header />
      <section className="relative overflow-hidden border-b border-base-border">
        <div
          className="pointer-events-none absolute inset-0 bg-hex-grid [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]"
          style={{ backgroundSize: "28px 28px" }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-base-border bg-base-900/70 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-500">
              <span className="h-1.5 w-1.5 animate-blink rounded-full bg-signal-cyan" />
              static analysis · runs in your browser
            </div>
            <h1 className="font-mono text-3xl font-semibold leading-tight tracking-tight text-ink-100 sm:text-5xl">
              LuaObf<span className="text-signal-cyan">Analyzer</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-300 sm:text-lg">
              Analyze Lua/Luau code safely with static analysis. Paste code you own or are
              authorized to review, and see exactly what it does — without running a single
              line of it.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/analyzer"
                className="rounded-md bg-signal-cyan px-5 py-2.5 font-mono text-sm font-semibold text-base-950 shadow-glow transition hover:brightness-110"
              >
                Start Analyzer
              </Link>
              <span className="font-mono text-xs text-ink-700">no signup · no code leaves your device</span>
            </div>
          </div>
          <div className="relative rounded-lg border border-base-border bg-base-900/80 shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-base-border px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-signal-red/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-signal-amber/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-signal-cyan/70" />
              <span className="ml-3 font-mono text-[11px] text-ink-700">sample.lua — read only</span>
            </div>
            <div className="relative overflow-hidden px-5 py-6 font-mono text-[13px] leading-relaxed">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 animate-scan bg-gradient-to-b from-signal-cyan/15 to-transparent" />
              <pre className="whitespace-pre-wrap break-all text-ink-300">
<span className="text-ink-700">1</span>  <span className="text-signal-violet">local</span> <span className="text-signal-amber">_0x9f2</span> = <span className="text-signal-cyan">"\104\116\116\112..."</span>
<span className="text-ink-700">2</span>  <span className="text-signal-violet">local</span> <span className="text-signal-amber">_0x1a4</span> = <span className="text-ink-500">game</span>:<span className="text-signal-red">HttpGet</span>(_0x9f2)
<span className="text-ink-700">3</span>  <span className="text-signal-red">loadstring</span>(_0x1a4)()
              </pre>
              <div className="mt-4 flex items-center gap-2 border-t border-base-border pt-4 font-mono text-[11px] text-ink-500">
                <span className="rounded bg-signal-red/10 px-2 py-0.5 text-signal-red">3 danger</span>
                <span className="rounded bg-signal-amber/10 px-2 py-0.5 text-signal-amber">1 warning</span>
                <span className="rounded bg-base-800 px-2 py-0.5 text-ink-500">score 78 / heavy</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-mono text-lg font-semibold text-ink-100">What it does</h2>
          <span className="font-mono text-xs text-ink-700">6 modules · one pass</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <FeatureCard key={f.index} index={f.index} title={f.title} description={f.description} />
          ))}
        </div>
      </section>
      <section className="border-t border-base-border bg-base-900/40">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-3 rounded-lg border border-signal-amber/20 bg-signal-amber/[0.04] p-5 sm:flex-row sm:items-start">
            <span className="font-mono text-signal-amber">⚠</span>
            <p className="text-sm leading-relaxed text-ink-300">
              LuaObf Analyzer only performs static, non-executing analysis and cannot guarantee
              complete or perfect deobfuscation — its scores and detections are heuristics meant
              to help you review code faster, not a definitive verdict. Only analyze code you own
              or have explicit permission to inspect.
            </p>
          </div>
        </div>
      </section>
      <footer className="border-t border-base-border py-8">
        <div className="mx-auto max-w-6xl px-4 text-center font-mono text-xs text-ink-700 sm:px-6">
          LuaObf Analyzer — static analysis only, everything runs in your browser.
        </div>
      </footer>
    </main>
  );
                      }
