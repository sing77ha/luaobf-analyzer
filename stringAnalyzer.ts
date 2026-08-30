import { DetectedString, Confidence } from "@/types/analyzer";
import { RawStringLiteral } from "./tokenizer";

const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function decodeBase64Manual(input: string): string | null {
  const cleaned = input.replace(/\s+/g, "");
  if (cleaned.length === 0 || cleaned.length % 4 !== 0) return null;
  const body = cleaned.replace(/=+$/g, "");
  if (!/^[A-Za-z0-9+/]+$/.test(body)) return null;

  let bits = "";
  for (const c of body) {
    const val = BASE64_CHARS.indexOf(c);
    if (val === -1) return null;
    bits += val.toString(2).padStart(6, "0");
  }
  const byteCount = Math.floor(bits.length / 8);
  let out = "";
  for (let i = 0; i < byteCount; i++) {
    const byte = bits.slice(i * 8, i * 8 + 8);
    out += String.fromCharCode(parseInt(byte, 2));
  }
  return out;
}

function decodeHexManual(input: string): string | null {
  const cleaned = input.replace(/0x/gi, "").replace(/[\s,]+/g, "");
  if (cleaned.length === 0 || cleaned.length % 2 !== 0) return null;
  if (!/^[0-9a-fA-F]+$/.test(cleaned)) return null;
  let out = "";
  for (let i = 0; i < cleaned.length; i += 2) {
    out += String.fromCharCode(parseInt(cleaned.slice(i, i + 2), 16));
  }
  return out;
}

function decodeEscapes(input: string): { text: string; count: number } {
  let count = 0;
  const text = input.replace(
    /\\x([0-9a-fA-F]{2})|\\(\d{1,3})|\\n|\\t|\\r|\\\\|\\"|\\'/g,
    (match, hex, dec) => {
      count++;
      if (hex) return String.fromCharCode(parseInt(hex, 16));
      if (dec) return String.fromCharCode(Math.min(255, parseInt(dec, 10)));
      switch (match) {
        case "\\n":
          return "\n";
        case "\\t":
          return "\t";
        case "\\r":
          return "\r";
        case "\\\\":
          return "\\";
        case '\\"':
          return '"';
        case "\\'":
          return "'";
        default:
          return match;
      }
    }
  );
  return { text, count };
}

function printableRatio(text: string): number {
  if (text.length === 0) return 0;
  let printable = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if ((code >= 32 && code <= 126) || code === 9 || code === 10 || code === 13) {
      printable++;
    }
  }
  return printable / text.length;
}

function confidenceFor(ratio: number, minLength: number, actualLength: number): Confidence {
  if (ratio > 0.9 && actualLength >= minLength) return "high";
  if (ratio > 0.6) return "medium";
  return "low";
}

let counter = 0;
function nextId(prefix: string): string {
  counter++;
  return `${prefix}-${counter}`;
}

export function analyzeStrings(rawStrings: RawStringLiteral[]): DetectedString[] {
  const results: DetectedString[] = [];

  for (const literal of rawStrings) {
    const raw = literal.content;
    if (raw.length === 0) continue;

    // 1. Escape-sequence heavy strings (\x41\x42... or \65\66...)
    const escapeMatches = raw.match(/\\x[0-9a-fA-F]{2}|\\\d{1,3}/g);
    if (escapeMatches && escapeMatches.length >= 3) {
      const { text, count } = decodeEscapes(raw);
      const ratio = printableRatio(text);
      results.push({
        id: nextId("str"),
        raw,
        encoding: "escape",
        decoded: text,
        confidence: confidenceFor(ratio, 4, text.length),
        line: literal.line,
        note: `${count} escape sequence(s) decoded`
      });
      continue;
    }

    // 2. Hex-looking strings: long runs of hex pairs, optionally 0x-prefixed
    const hexCandidate = raw.trim();
    const looksHex =
      hexCandidate.length >= 8 &&
      /^(0x)?[0-9a-fA-F]{2}([\s,]*(0x)?[0-9a-fA-F]{2})+$/.test(hexCandidate);
    if (looksHex) {
      const decoded = decodeHexManual(hexCandidate);
      if (decoded) {
        const ratio = printableRatio(decoded);
        results.push({
          id: nextId("str"),
          raw,
          encoding: "hex",
          decoded,
          confidence: confidenceFor(ratio, 4, decoded.length),
          line: literal.line,
          note: `Decoded ${decoded.length} byte(s) from hex`
        });
        continue;
      }
    }

    // 3. Base64-looking strings
    const b64Candidate = raw.trim();
    const looksBase64 =
      b64Candidate.length >= 12 &&
      b64Candidate.length % 4 === 0 &&
      /^[A-Za-z0-9+/]+=*$/.test(b64Candidate) &&
      /[A-Za-z]/.test(b64Candidate);
    if (looksBase64) {
      const decoded = decodeBase64Manual(b64Candidate);
      if (decoded !== null) {
        const ratio = printableRatio(decoded);
        // Require a reasonable printable ratio to avoid flagging every
        // short alphanumeric identifier-like string as "base64".
        if (ratio > 0.5) {
          results.push({
            id: nextId("str"),
            raw,
            encoding: "base64",
            decoded,
            confidence: confidenceFor(ratio, 4, decoded.length),
            line: literal.line,
            note: `Decoded ${decoded.length} byte(s) from base64`
          });
          continue;
        }
      }
    }
  }

  return results;
}

// Detects chains of string-literal concatenation using the `..` operator,
// e.g. "h" .. "t" .. "t" .. "p" -- a very common way obfuscators hide a
// literal from naive substring search. Operates on the original source
// (not the masked one) since it needs to see the `..` tokens themselves.
export function analyzeConcatenation(source: string, rawStrings: RawStringLiteral[]): DetectedString[] {
  if (rawStrings.length < 3) return [];
  const sorted = [...rawStrings].sort((a, b) => a.startIndex - b.startIndex);
  const results: DetectedString[] = [];

  let chainStart = 0;
  while (chainStart < sorted.length) {
    let chainEnd = chainStart;
    let combined = sorted[chainStart].content;

    while (chainEnd + 1 < sorted.length) {
      const current = sorted[chainEnd];
      const next = sorted[chainEnd + 1];
      const between = source.slice(current.endIndex, next.startIndex);
      if (/^\s*\.\.\s*$/.test(between)) {
        combined += next.content;
        chainEnd++;
      } else {
        break;
      }
    }

    if (chainEnd > chainStart) {
      // A real chain of 2+ literals joined by `..`
      results.push({
        id: nextId("concat"),
        raw: combined,
        encoding: "concatenated",
        decoded: combined,
        confidence: chainEnd - chainStart >= 3 ? "high" : "medium",
        line: sorted[chainStart].line,
        note: `${chainEnd - chainStart + 1} string literals joined with '..'`
      });
    }

    chainStart = chainEnd + 1;
  }

  return results;
}
