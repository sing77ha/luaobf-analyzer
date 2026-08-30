import { CodeStructureStats } from "@/types/analyzer";

function countMatches(text: string, regex: RegExp): number {
  const m = text.match(regex);
  return m ? m.length : 0;
}

export function analyzeStructure(
  source: string,
  masked: string,
  commentLines: number,
  suspiciousApiCalls: number
): CodeStructureStats {
  const lines = source.length ? source.split("\n") : [];
  const totalLines = lines.length;
  const nonEmptyLines = lines.filter((l) => l.trim().length > 0).length;

  // Functions: `function name(...)`, `local function name(...)`, and
  // anonymous `function(...)`.
  const functions = countMatches(masked, /\bfunction\s*[A-Za-z_][\w.:]*\s*\(/g) +
    countMatches(masked, /\bfunction\s*\(/g);

  // Local variable declarations: `local x`, `local x, y, z` (excluding
  // `local function`, counted separately above but a local function name
  // is still a local binding so we count it once via the function regex
  // and avoid double counting by excluding `local function` here).
  const localFunctionDecls = countMatches(masked, /\blocal\s+function\b/g);
  const localStatements = masked.match(/\blocal\s+(?!function\b)([A-Za-z_][\w]*\s*(,\s*[A-Za-z_][\w]*\s*)*)/g) || [];
  let localVariables = 0;
  for (const stmt of localStatements) {
    const names = stmt.replace(/^local\s+/, "").split(",");
    localVariables += names.length;
  }
  localVariables += localFunctionDecls;

  // Global references: assignment to a bare identifier or dotted/colon
  // path at the start of a statement, not preceded by `local`. This is a
  // heuristic, not a scope-accurate resolver.
  const globalReferences = countMatches(
    masked,
    /(^|\n)\s*(?!local\b)[A-Za-z_][\w]*(\.[A-Za-z_][\w]*|\[[^\]]+\])*(\s*[:.][A-Za-z_][\w]*)*\s*=(?!=)/g
  );

  const loops = countMatches(masked, /\b(for|while|repeat)\b/g);
  const conditions = countMatches(masked, /\bif\b/g) + countMatches(masked, /\belseif\b/g);
  const stringOperations =
    countMatches(masked, /\.\./g) + countMatches(masked, /\bstring\s*\.\s*\w+\s*\(/g);

  return {
    functions,
    localVariables,
    globalReferences,
    loops,
    conditions,
    stringOperations,
    suspiciousApiCalls,
    totalLines,
    nonEmptyLines,
    commentLines
  };
}
