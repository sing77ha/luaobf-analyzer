# LuaObf Analyzer

Analyze Lua/Luau code safely with **static analysis** — no execution, no `eval`,
nothing sent to a server. Everything runs client-side in your browser.

> ⚠️ Only analyze code you own or have explicit permission to inspect.
> The obfuscation score and detections in this tool are heuristics meant to
> help you review code faster — they are not a definitive verdict, and this
> tool cannot guarantee complete deobfuscation.

## Project

**LuaObf Analyzer** — a static-analysis web app for understanding obfuscated
Lua/Luau source without ever running it.

## Features

- **Lua/Luau Code Editor** — Monaco-based editor with Lua syntax highlighting,
  line/character counts, and file upload (`.lua`, `.luau`, `.txt`).
- **Toolbar actions** — Analyze, Format (re-indent), Clear, Copy, Download all
  work against the live editor content.
- **String Analyzer** — detects Base64, hexadecimal, escape-sequence, and
  `..`-concatenated strings, and shows a safe decoded preview with a
  confidence rating.
- **Suspicious Pattern Scanner** — flags calls like `loadstring`, `load`,
  `HttpGet`, `getgenv`, `setclipboard`, and other dynamic-execution or
  exfiltration-prone APIs, including ones hidden inside encoded strings.
- **URL Scanner** — lists URLs found in the source (including ones only
  visible after decoding), with a basic risk indicator. URLs are **never**
  fetched automatically.
- **Code Structure** — counts functions, local variables, global references,
  loops, conditions, string operations, and suspicious API calls.
- **Obfuscation Score** — a 0–100 heuristic built from identifier naming,
  string density, escape/hex density, nesting depth, dynamic-execution
  signals, encoded constants, and control-flow complexity.
- **Safe Simplification** — renames auto-generated-looking local variables,
  re-indents the code, and annotates findings with inline comments. The
  original source is always preserved.
- **Diff Viewer** — toggle a full line-by-line diff between the original and
  simplified code.
- **Feedback states** — loading state while analyzing, empty state before the
  first run, error toasts for bad input/upload/copy/download, and success
  toasts for analyze/copy/download.

## Security model

- Lua/Luau source is **never executed, evaluated, or transpiled**. All
  analysis is done with a hand-written tokenizer plus regex/text scans —
  no `eval()` anywhere in the codebase.
- All core analysis logic runs **entirely in the browser** (client
  components) — no source code is sent to a server or third-party API.
- Detected URLs are displayed as data only; the app never issues a network
  request to them automatically.
- Uploaded files are limited to `.lua`, `.luau`, and `.txt`, capped at 2 MB.
  Extremely large sources are truncated before analysis to keep the tab
  responsive.
- All rendered text goes through React's normal escaping (no
  `dangerouslySetInnerHTML`), which prevents XSS from pasted/analyzed source.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Monaco Editor (`@monaco-editor/react`)
- No database, no server-side API routes, no environment variables required

## Requirements

- Node.js **18.17 or later** (Next.js 14 requirement)
- npm 9+ (or an equivalent package manager)

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Production Build

```bash
npm run build
npm start
```

## Vercel Deployment

1. Create a GitHub repository and push this project to it.
2. Upload the project (`git add . && git commit -m "Initial commit" && git push`).
3. Go to [vercel.com](https://vercel.com) and sign in.
4. Choose **Add New → Project**, then **Import** the GitHub repository.
5. Deploy — Vercel auto-detects the Next.js framework preset, and no
   environment variables are required (`.env.example` is a placeholder only).

Next.js apps deploy to Vercel directly with zero extra configuration: no
database, no serverless cron jobs, and no long-running server process are
needed for this project.

## Project structure

```
luaobf-analyzer/
├── app/                  # Next.js App Router pages
│   ├── page.tsx          # Landing page
│   ├── analyzer/page.tsx # Analyzer UI
│   ├── layout.tsx
│   └── globals.css
├── components/           # UI components (editor, toolbar, result panels)
├── lib/analyzer/         # Static-analysis engine (tokenizer, scanners, scorer)
├── types/analyzer.ts     # Shared TypeScript types
├── utils/                # Formatting, diffing, sanitization helpers
├── public/               # Static assets
├── package.json
├── next-env.d.ts
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── next.config.js
├── .env.example
├── .gitignore
└── README.md
```

## Known limitations

- The tokenizer, structure counter, and re-indenter are heuristic and
  regex/character-scan based, not a full Lua grammar parser — unusual
  formatting (e.g. heavily semicolon-packed one-liners) may not re-indent
  perfectly.
- The obfuscation score is a weighted heuristic, not a classifier trained on
  known obfuscators, and should be read as a prioritization aid, not proof of
  what produced the code.
- "Global references" and "local variables" counts are approximations based
  on lexical patterns, not full scope resolution.
