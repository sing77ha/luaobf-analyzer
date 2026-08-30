import { SuspiciousMatch, SuspicionLevel, DetectedString } from "@/types/analyzer";

interface PatternDef {
  keyword: string;
  regex: RegExp;
  level: SuspicionLevel;
  description: string;
}

// Each pattern is matched against the *masked* source, i.e. code with all
// string and comment bodies blanked out. That means a match here is a
// real identifier/call in the executable code, not a coincidental word
// inside a string literal or a comment.
const PATTERNS: PatternDef[] = [
  {
    keyword: "loadstring",
    regex: /\bloadstring\s*\(/g,
    level: "danger",
    description: "Compiles and can execute a string as Lua code at runtime."
  },
  {
    keyword: "load",
    regex: /(?<![A-Za-z0-9_.])load\s*\(/g,
    level: "danger",
    description: "Standard Lua dynamic code loader; can execute arbitrary generated code."
  },
  {
    keyword: "loadfile",
    regex: /\bloadfile\s*\(/g,
    level: "warning",
    description: "Loads and can execute Lua code from a file path."
  },
  {
    keyword: "dofile",
    regex: /\bdofile\s*\(/g,
    level: "warning",
    description: "Executes a Lua file directly."
  },
  {
    keyword: "getgenv",
    regex: /\bgetgenv\s*\(/g,
    level: "danger",
    description: "Roblox executor API that exposes the global environment table, commonly used by injected scripts."
  },
  {
    keyword: "getrenv",
    regex: /\bgetrenv\s*\(/g,
    level: "warning",
    description: "Roblox executor API that exposes the Roblox environment table."
  },
  {
    keyword: "getfenv",
    regex: /\bgetfenv\s*\(/g,
    level: "warning",
    description: "Reads a function's environment table; often used to reach globals indirectly."
  },
  {
    keyword: "setfenv",
    regex: /\bsetfenv\s*\(/g,
    level: "warning",
    description: "Rewrites a function's environment table; can redirect global lookups."
  },
  {
    keyword: "setclipboard",
    regex: /\bsetclipboard\s*\(/g,
    level: "warning",
    description: "Writes to the system clipboard; frequently used by key/link distribution scripts."
  },
  {
    keyword: "HttpGet",
    regex: /\bHttpGet\s*\(/g,
    level: "danger",
    description: "Fetches remote content over HTTP, often piped into loadstring to run remote code."
  },
  {
    keyword: "HttpPost",
    regex: /\bHttpPost\s*\(/g,
    level: "warning",
    description: "Sends an HTTP POST request, potentially exfiltrating data."
  },
  {
    keyword: "HttpService",
    regex: /\bHttpService\b/g,
    level: "info",
    description: "References Roblox's HttpService, used for any networking calls."
  },
  {
    keyword: "game:HttpGet",
    regex: /game\s*:\s*HttpGet\s*\(/g,
    level: "danger",
    description: "Fetches remote content via the game service, a common remote-code-execution pattern."
  },
  {
    keyword: "request",
    regex: /(?<![A-Za-z0-9_.])request\s*\(\s*\{/g,
    level: "warning",
    description: "Executor-provided HTTP request function; can send or receive arbitrary network data."
  },
  {
    keyword: "syn.request",
    regex: /\bsyn\s*\.\s*request\s*\(/g,
    level: "warning",
    description: "Synapse executor networking API."
  },
  {
    keyword: "debug.getupvalue",
    regex: /\bdebug\s*\.\s*getupvalue\s*\(/g,
    level: "info",
    description: "Reads a closure's captured (upvalue) variables; common in deobfuscation/introspection tooling."
  },
  {
    keyword: "debug.setupvalue",
    regex: /\bdebug\s*\.\s*setupvalue\s*\(/g,
    level: "warning",
    description: "Overwrites a closure's captured variables at runtime."
  },
  {
    keyword: "string.char (dynamic build)",
    regex: /string\s*\.\s*char\s*\([^)]{40,}\)/g,
    level: "info",
    description: "Builds a string one character code at a time; a classic string-hiding technique."
  },
  {
    keyword: "rawget/rawset",
    regex: /\braw(get|set)\s*\(/g,
    level: "info",
    description: "Bypasses metatables when reading/writing a table; sometimes used to hide global access."
  },
  {
    keyword: "pcall+load",
    regex: /pcall\s*\(\s*(loadstring|load)\s*\(/g,
    level: "danger",
    description: "Wraps dynamic code execution in pcall, likely to suppress errors from a payload."
  }
];

let counter = 0;
function nextId(): string {
  counter++;
  return `sus-${counter}`;
}

function lineAndColumnOf(masked: string, index: number): { line: number; column: number } {
  let line = 1;
  let lastNewline = -1;
  for (let i = 0; i < index; i++) {
    if (masked[i] === "\n") {
      line++;
      lastNewline = i;
    }
  }
  return { line, column: index - lastNewline };
}

function contextAround(source: string, index: number): string {
  const lineStart = source.lastIndexOf("\n", index) + 1;
  let lineEnd = source.indexOf("\n", index);
  if (lineEnd === -1) lineEnd = source.length;
  return source.slice(lineStart, lineEnd).trim().slice(0, 160);
}

export function scanPatterns(source: string, masked: string): SuspiciousMatch[] {
  const results: SuspiciousMatch[] = [];

  for (const pattern of PATTERNS) {
    pattern.regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.regex.exec(masked)) !== null) {
      const { line, column } = lineAndColumnOf(masked, match.index);
      results.push({
        id: nextId(),
        keyword: pattern.keyword,
        line,
        column,
        context: contextAround(source, match.index),
        level: pattern.level,
        description: pattern.description
      });
      if (match[0].length === 0) pattern.regex.lastIndex++;
    }
  }

  return results.sort((a, b) => a.line - b.line || a.column - b.column);
}

// Re-scans decoded string content (from base64/hex/escape/concat detection)
// for the same suspicious keywords, since obfuscated scripts commonly hide
// a call like `loadstring` inside an encoded string that is decoded and
// executed at runtime. This never executes the decoded text -- it only
// runs the same read-only keyword regexes against it as plain text.
export function scanDecodedStrings(decodedStrings: DetectedString[]): SuspiciousMatch[] {
  const results: SuspiciousMatch[] = [];

  for (const entry of decodedStrings) {
    if (!entry.decoded) continue;
    for (const pattern of PATTERNS) {
      pattern.regex.lastIndex = 0;
      if (pattern.regex.test(entry.decoded)) {
        results.push({
          id: nextId(),
          keyword: pattern.keyword,
          line: entry.line,
          column: 0,
          context: `Found inside decoded ${entry.encoding} string: "${entry.decoded.slice(0, 120)}"`,
          level: pattern.level,
          description: `${pattern.description} (hidden inside an encoded string literal)`
        });
      }
    }
  }

  return results;
}
