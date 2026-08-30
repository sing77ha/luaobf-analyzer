// Shared types for the LuaObf Analyzer static-analysis engine.
// Everything here describes data produced by client-side, non-executing
// analysis of Lua/Luau source text.

export type Confidence = "low" | "medium" | "high";

export type StringEncoding = "base64" | "hex" | "escape" | "concatenated" | "plain";

export interface DetectedString {
  id: string;
  raw: string;
  encoding: StringEncoding;
  decoded: string | null;
  confidence: Confidence;
  line: number;
  note?: string;
}

export type SuspicionLevel = "info" | "warning" | "danger";

export interface SuspiciousMatch {
  id: string;
  keyword: string;
  line: number;
  column: number;
  context: string;
  level: SuspicionLevel;
  description: string;
}

export type UrlRisk = "low" | "medium" | "high";

export interface DetectedUrl {
  id: string;
  url: string;
  type: "http" | "https" | "unknown-scheme" | "reconstructed";
  line: number;
  risk: UrlRisk;
  reason: string;
}

export interface CodeStructureStats {
  functions: number;
  localVariables: number;
  globalReferences: number;
  loops: number;
  conditions: number;
  stringOperations: number;
  suspiciousApiCalls: number;
  totalLines: number;
  nonEmptyLines: number;
  commentLines: number;
}

export interface ObfuscationFactor {
  label: string;
  weight: number;
  score: number; // 0-100 contribution before weighting
  detail: string;
}

export interface ObfuscationScoreResult {
  score: number; // 0-100 overall
  band: "minimal" | "light" | "moderate" | "heavy" | "extreme";
  factors: ObfuscationFactor[];
}

export interface RenameMapping {
  original: string;
  renamed: string;
  occurrences: number;
}

export interface SimplificationResult {
  original: string;
  simplified: string;
  renameMap: RenameMapping[];
  annotations: { line: number; note: string }[];
}

export interface DiffLine {
  type: "same" | "add" | "remove";
  originalLine: number | null;
  newLine: number | null;
  text: string;
}

export interface AnalysisResult {
  source: string;
  lineCount: number;
  charCount: number;
  strings: DetectedString[];
  suspiciousMatches: SuspiciousMatch[];
  urls: DetectedUrl[];
  structure: CodeStructureStats;
  obfuscation: ObfuscationScoreResult;
  simplification: SimplificationResult;
  diff: DiffLine[];
  truncated: boolean;
}

export interface ToastMessage {
  id: string;
  kind: "success" | "error" | "info";
  text: string;
}
