import { DetectedUrl, DetectedString, UrlRisk } from "@/types/analyzer";
import { RawStringLiteral } from "./tokenizer";

const URL_REGEX = /\b(https?:\/\/[^\s"'<>\)\]}]+)/gi;
const IP_HOST_REGEX = /^https?:\/\/(\d{1,3}\.){3}\d{1,3}(:\d+)?/i;

const HIGH_RISK_HOSTS = [
  "pastebin.com",
  "paste.ee",
  "hastebin.com",
  "ghostbin.com",
  "raw.githubusercontent.com",
  "cdn.discordapp.com/attachments",
  "discord.com/api/webhooks",
  "discordapp.com/api/webhooks",
  "bit.ly",
  "is.gd",
  "tinyurl.com",
  "0x0.st",
  "transfer.sh"
];

function assessRisk(url: string): { risk: UrlRisk; reason: string } {
  if (IP_HOST_REGEX.test(url)) {
    return { risk: "high", reason: "Points directly at a raw IP address rather than a domain name." };
  }
  const lower = url.toLowerCase();
  if (lower.includes("api/webhooks")) {
    return { risk: "high", reason: "Looks like a webhook endpoint, commonly used to exfiltrate data silently." };
  }
  const matchedHost = HIGH_RISK_HOSTS.find((host) => lower.includes(host));
  if (matchedHost) {
    return {
      risk: "high",
      reason: `Matches a host (${matchedHost}) frequently used to host or relay payloads.`
    };
  }
  if (url.toLowerCase().endsWith(".lua") || url.toLowerCase().endsWith(".luau")) {
    return { risk: "medium", reason: "Points at a remote Lua/Luau source file." };
  }
  if (lower.startsWith("http://")) {
    return { risk: "medium", reason: "Uses unencrypted HTTP rather than HTTPS." };
  }
  return { risk: "low", reason: "No specific risk indicators beyond being a network endpoint." };
}

let counter = 0;
function nextId(): string {
  counter++;
  return `url-${counter}`;
}

function lineOf(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) {
    if (source[i] === "\n") line++;
  }
  return line;
}

export function scanUrls(
  source: string,
  rawStrings: RawStringLiteral[],
  decodedStrings: DetectedString[]
): DetectedUrl[] {
  const results: DetectedUrl[] = [];
  const seen = new Set<string>();

  // 1. Literal URLs sitting directly in the raw source (inside string
  // literals). We scan the full source text since URL characters are
  // plain ASCII and never trigger the tokenizer's escape handling.
  URL_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = URL_REGEX.exec(source)) !== null) {
    const url = match[1];
    if (seen.has(url)) continue;
    seen.add(url);
    const { risk, reason } = assessRisk(url);
    results.push({
      id: nextId(),
      url,
      type: url.toLowerCase().startsWith("https") ? "https" : "http",
      line: lineOf(source, match.index),
      risk,
      reason
    });
  }

  // 2. URLs that only appear once strings have been decoded (base64/hex/
  // escape-encoded) or reconstructed from `..` concatenation chains.
  for (const entry of decodedStrings) {
    if (!entry.decoded) continue;
    URL_REGEX.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = URL_REGEX.exec(entry.decoded)) !== null) {
      const url = m[1];
      const key = `reconstructed:${url}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const { risk, reason } = assessRisk(url);
      results.push({
        id: nextId(),
        url,
        type: "reconstructed",
        line: entry.line,
        risk,
        reason: `${reason} (only visible after decoding a ${entry.encoding} string)`
      });
    }
  }

  return results.sort((a, b) => a.line - b.line);
}
