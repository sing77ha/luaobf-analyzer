import {
  ObfuscationFactor,
  ObfuscationScoreResult,
  DetectedString,
  SuspiciousMatch,
  CodeStructureStats
} from "@/types/analyzer";

const LUA_KEYWORDS = new Set([
  "and", "break", "do", "else", "elseif", "end", "false", "for", "function",
  "goto", "if", "in", "local", "nil", "not", "or", "repeat", "return",
  "then", "true", "until", "while", "self"
]);

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

function identifierFactor(masked: string): ObfuscationFactor {
  const ids = masked.match(/\b[A-Za-z_][A-Za-z0-9_]*\b/g) || [];
  const filtered = ids.filter((id) => !LUA_KEYWORDS.has(id));
  if (filtered.length === 0) {
    return { label: "Identifier naming", weight: 0.15, score: 0, detail: "No identifiers found." };
  }
  const avgLen = filtered.reduce((sum, id) => sum + id.length, 0) / filtered.length;
  const hexLike = filtered.filter((id) => /^_?0x[0-9a-fA-F]{2,}$/i.test(id) || /^[lI1O0]{4,}$/.test(id)).length;
  const hexRatio = hexLike / filtered.length;

  // Shorter average identifier length and more hex/lookalike identifiers
  // both push the score up.
  const lengthScore = clamp(((4 - Math.min(avgLen, 4)) / 4) * 100);
  const hexScore = clamp(hexRatio * 300);
  const score = clamp(lengthScore * 0.6 + hexScore * 0.4);

  return {
    label: "Identifier naming",
    weight: 0.15,
    score,
    detail: `Average identifier length ${avgLen.toFixed(1)} chars; ${hexLike} identifier(s) look auto-generated.`
  };
}

function stringDensityFactor(source: string, rawStringsTotalChars: number): ObfuscationFactor {
  const ratio = source.length > 0 ? rawStringsTotalChars / source.length : 0;
  const score = clamp(ratio * 160);
  return {
    label: "String density",
    weight: 0.15,
    score,
    detail: `String literal content makes up ${(ratio * 100).toFixed(1)}% of the source.`
  };
}

function escapeDensityFactor(strings: DetectedString[], totalLines: number): ObfuscationFactor {
  const escapeStrings = strings.filter((s) => s.encoding === "escape" || s.encoding === "hex");
  const perHundredLines = totalLines > 0 ? (escapeStrings.length / totalLines) * 100 : escapeStrings.length * 100;
  const score = clamp(perHundredLines * 8);
  return {
    label: "Escape/hex sequence density",
    weight: 0.15,
    score,
    detail: `${escapeStrings.length} escape- or hex-encoded string literal(s) detected.`
  };
}

function nestingFactor(masked: string): ObfuscationFactor {
  let depth = 0;
  let maxDepth = 0;
  for (const ch of masked) {
    if (ch === "(" || ch === "{" || ch === "[") {
      depth++;
      if (depth > maxDepth) maxDepth = depth;
    } else if (ch === ")" || ch === "}" || ch === "]") {
      depth = Math.max(0, depth - 1);
    }
  }
  const score = clamp(((maxDepth - 3) / 12) * 100);
  return {
    label: "Nested expression depth",
    weight: 0.15,
    score,
    detail: `Maximum bracket nesting depth is ${maxDepth}.`
  };
}

function dynamicExecFactor(matches: SuspiciousMatch[]): ObfuscationFactor {
  const dangerCount = matches.filter((m) => m.level === "danger").length;
  const warningCount = matches.filter((m) => m.level === "warning").length;
  const score = clamp(dangerCount * 35 + warningCount * 12);
  return {
    label: "Dynamic execution indicators",
    weight: 0.2,
    score,
    detail: `${dangerCount} high-risk and ${warningCount} medium-risk API call(s) found.`
  };
}

function encodedConstantsFactor(strings: DetectedString[]): ObfuscationFactor {
  const encoded = strings.filter((s) => s.encoding !== "plain").length;
  const score = clamp(encoded * 10);
  return {
    label: "Encoded constants",
    weight: 0.1,
    score,
    detail: `${encoded} string literal(s) appear to be encoded or reconstructed rather than plain text.`
  };
}

function controlFlowFactor(structure: CodeStructureStats): ObfuscationFactor {
  const branchDensity =
    structure.nonEmptyLines > 0
      ? ((structure.loops + structure.conditions) / structure.nonEmptyLines) * 100
      : 0;
  const score = clamp((branchDensity - 15) * 3);
  return {
    label: "Control-flow complexity",
    weight: 0.1,
    score,
    detail: `${structure.loops} loop(s) and ${structure.conditions} branch(es) across ${structure.nonEmptyLines} non-empty line(s).`
  };
}

function bandFor(score: number): ObfuscationScoreResult["band"] {
  if (score < 15) return "minimal";
  if (score < 35) return "light";
  if (score < 60) return "moderate";
  if (score < 82) return "heavy";
  return "extreme";
}

export function computeObfuscationScore(
  source: string,
  masked: string,
  strings: DetectedString[],
  suspiciousMatches: SuspiciousMatch[],
  structure: CodeStructureStats
): ObfuscationScoreResult {
  const rawStringsTotalChars = strings.reduce((sum, s) => sum + s.raw.length, 0);

  const factors: ObfuscationFactor[] = [
    identifierFactor(masked),
    stringDensityFactor(source, rawStringsTotalChars),
    escapeDensityFactor(strings, structure.totalLines),
    nestingFactor(masked),
    dynamicExecFactor(suspiciousMatches),
    encodedConstantsFactor(strings),
    controlFlowFactor(structure)
  ];

  const weightSum = factors.reduce((sum, f) => sum + f.weight, 0);
  const weighted = factors.reduce((sum, f) => sum + f.score * f.weight, 0) / (weightSum || 1);
  const score = Math.round(clamp(weighted));

  return {
    score,
    band: bandFor(score),
    factors
  };
}
