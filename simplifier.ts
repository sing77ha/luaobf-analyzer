import {
  SimplificationResult,
  RenameMapping,
  SuspiciousMatch,
  DetectedString
} from "@/types/analyzer";
import { tokenize } from "./tokenizer";

const LUA_KEYWORDS = new Set([
  "and", "break", "do", "else", "elseif", "end", "false", "for", "function",
  "goto", "if", "in", "local", "nil", "not", "or", "repeat", "return",
  "then", "true", "until", "while"
]);

const COMMON_SHORT_NAMES = new Set(["i", "j", "k", "n", "v", "e", "t", "x", "y", "id", "ok", "fn", "cb", "self"]);

function looksObfuscated(name: string): boolean {
  if (LUA_KEYWORDS.has(name)) return false;
  if (COMMON_SHORT_NAMES.has(name.toLowerCase())) return false;
  if (/^_?0x[0-9a-fA-F]{2,}$/.test(name)) return true;
  if (/^[lI1O0]{3,}$/.test(name)) return true;
  if (/^_[0-9]+$/.test(name)) return true;
  if (name.length <= 2) return true;
  return false;
}

// Finds `local` declarations in the masked source and returns the set of
// declared names that look auto-generated / obfuscated.
function collectRenameCandidates(masked: string): string[] {
  const names = new Set<string>();

  const localVarRegex = /\blocal\s+(?!function\b)([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)/g;
  let m: RegExpExecArray | null;
  while ((m = localVarRegex.exec(masked)) !== null) {
    for (const raw of m[1].split(",")) {
      const name = raw.trim();
      if (name && looksObfuscated(name)) names.add(name);
    }
  }

  const localFnRegex = /\blocal\s+function\s+([A-Za-z_]\w*)/g;
  while ((m = localFnRegex.exec(masked)) !== null) {
    const name = m[1];
    if (looksObfuscated(name)) names.add(name);
  }

  const paramRegex = /\bfunction\s*[A-Za-z_]?[\w.:]*\s*\(([^)]*)\)/g;
  while ((m = paramRegex.exec(masked)) !== null) {
    for (const raw of m[1].split(",")) {
      const name = raw.trim();
      if (name && name !== "..." && looksObfuscated(name)) names.add(name);
    }
  }

  return Array.from(names);
}

function buildRenameMap(names: string[]): Map<string, string> {
  const map = new Map<string, string>();
  names.forEach((name, index) => {
    map.set(name, `local_${index + 1}`);
  });
  return map;
}

// Applies the rename map to `source`, using `masked` (same length, same
// line breaks) to decide which identifier tokens are real code vs. text
// that happens to sit inside a string or comment.
function applyRenames(
  source: string,
  masked: string,
  renameMap: Map<string, string>
): { output: string; occurrences: Map<string, number> } {
  const occurrences = new Map<string, number>();
  if (renameMap.size === 0) return { output: source, occurrences };

  const identifierRegex = /\b[A-Za-z_]\w*\b/g;
  let result = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = identifierRegex.exec(masked)) !== null) {
    const token = match[0];
    const replacement = renameMap.get(token);
    result += source.slice(lastIndex, match.index);
    if (replacement) {
      result += replacement;
      occurrences.set(token, (occurrences.get(token) || 0) + 1);
    } else {
      result += source.slice(match.index, match.index + token.length);
    }
    lastIndex = match.index + token.length;
  }
  result += source.slice(lastIndex);

  return { output: result, occurrences };
}

// Heuristic re-indentation based on block-opening/closing keywords found
// in the masked text. This is intentionally simple: it is a readability
// aid, not a validating parser, and unusual formatting in the original
// source (e.g. semicolon-separated one-liners) may not re-indent perfectly.
function reindent(renamedSource: string, masked: string): string {
  const codeLines = renamedSource.split("\n");
  const maskLines = masked.split("\n");
  const indentUnit = "  ";
  let depth = 0;
  const out: string[] = [];

  for (let i = 0; i < codeLines.length; i++) {
    const maskedLine = (maskLines[i] || "").trim();
    const codeLine = codeLines[i].trim();

    const startsElseIf = /^elseif\b/.test(maskedLine);
    const startsElse = !startsElseIf && /^else\b/.test(maskedLine);
    const startsEndOrUntil = /^(end|until)\b/.test(maskedLine);
    const isDedentLine = startsElseIf || startsElse || startsEndOrUntil;

    const printDepth = Math.max(0, depth - (isDedentLine ? 1 : 0));

    if (codeLine.length === 0) {
      out.push("");
    } else {
      out.push(indentUnit.repeat(printDepth) + codeLine);
    }

    let opens = (maskedLine.match(/\b(function|do|repeat)\b/g) || []).length;
    if (!startsElseIf && !startsElse) {
      opens += (maskedLine.match(/\bthen\b/g) || []).length;
    }
    const closes = startsElseIf || startsElse ? 0 : (maskedLine.match(/\b(end|until)\b/g) || []).length;

    depth = Math.max(0, depth + opens - closes);
  }

  return out.join("\n");
}

interface AnnotationSource {
  line: number;
  note: string;
}

function buildAnnotations(
  suspiciousMatches: SuspiciousMatch[],
  strings: DetectedString[]
): AnnotationSource[] {
  const notes: AnnotationSource[] = [];

  for (const match of suspiciousMatches) {
    notes.push({
      line: match.line,
      note: `suspicious: ${match.keyword} - ${match.description}`
    });
  }

  for (const s of strings) {
    if (s.encoding === "plain") continue;
    const preview = (s.decoded ?? "").replace(/\s+/g, " ").slice(0, 80);
    notes.push({
      line: s.line,
      note: `decoded (${s.encoding}): ${preview}${preview.length === 80 ? "..." : ""}`
    });
  }

  return notes;
}

function insertAnnotations(reindented: string, annotations: AnnotationSource[]): string {
  if (annotations.length === 0) return reindented;

  const byLine = new Map<number, string[]>();
  for (const a of annotations) {
    if (!byLine.has(a.line)) byLine.set(a.line, []);
    byLine.get(a.line)!.push(a.note);
  }

  const lines = reindented.split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1;
    const notes = byLine.get(lineNumber);
    if (notes) {
      const indentMatch = lines[i].match(/^(\s*)/);
      const indent = indentMatch ? indentMatch[1] : "";
      for (const note of notes) {
        out.push(`${indent}-- [LuaObf Analyzer] ${note}`);
      }
    }
    out.push(lines[i]);
  }
  return out.join("\n");
}

// Used by the toolbar's standalone "Format" action: re-indents the code
// without renaming anything or adding annotation comments.
export function formatCode(source: string): string {
  const { masked } = tokenize(source);
  return reindent(source, masked);
}

export function simplify(
  source: string,
  masked: string,
  strings: DetectedString[],
  suspiciousMatches: SuspiciousMatch[]
): SimplificationResult {
  const candidates = collectRenameCandidates(masked);
  const renameMap = buildRenameMap(candidates);
  const { output: renamedSource, occurrences } = applyRenames(source, masked, renameMap);
  const reindented = reindent(renamedSource, masked);
  const annotations = buildAnnotations(suspiciousMatches, strings);
  const withAnnotations = insertAnnotations(reindented, annotations);

  const renameMapping: RenameMapping[] = Array.from(renameMap.entries()).map(([original, renamed]) => ({
    original,
    renamed,
    occurrences: occurrences.get(original) || 0
  }));

  return {
    original: source,
    simplified: withAnnotations,
    renameMap: renameMapping,
    annotations
  };
}
