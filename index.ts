import { AnalysisResult } from "@/types/analyzer";
import { tokenize } from "./tokenizer";
import { analyzeStrings, analyzeConcatenation } from "./stringAnalyzer";
import { scanPatterns, scanDecodedStrings } from "./patternScanner";
import { scanUrls } from "./urlScanner";
import { analyzeStructure } from "./codeStructure";
import { computeObfuscationScore } from "./obfuscationScore";
import { simplify } from "./simplifier";
import { countLines, countChars, diffLines } from "@/utils/format";
import { truncateSource } from "@/utils/sanitize";

// This module never executes, evals, or transpiles the user's code. Every
// step below is either a regex/character scan over plain text or simple
// arithmetic on the results of those scans. Nothing here performs network
// requests: URLs are only ever displayed, never fetched.
export function runAnalysis(rawSource: string): AnalysisResult {
  const { text: source, truncated } = truncateSource(rawSource);

  const { masked, rawStrings, commentLines } = tokenize(source);

  const literalStrings = analyzeStrings(rawStrings);
  const concatStrings = analyzeConcatenation(source, rawStrings);
  const allDetectedStrings = [...literalStrings, ...concatStrings];

  const directMatches = scanPatterns(source, masked);
  const hiddenMatches = scanDecodedStrings(allDetectedStrings);
  const suspiciousMatches = [...directMatches, ...hiddenMatches];

  const urls = scanUrls(source, rawStrings, allDetectedStrings);

  const structure = analyzeStructure(source, masked, commentLines, suspiciousMatches.length);

  const obfuscation = computeObfuscationScore(source, masked, allDetectedStrings, suspiciousMatches, structure);

  const simplification = simplify(source, masked, allDetectedStrings, suspiciousMatches);
  const diff = diffLines(source, simplification.simplified);

  return {
    source,
    lineCount: countLines(source),
    charCount: countChars(source),
    strings: allDetectedStrings,
    suspiciousMatches,
    urls,
    structure,
    obfuscation,
    simplification,
    diff,
    truncated
  };
}
