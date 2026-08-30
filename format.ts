import { DiffLine } from "@/types/analyzer";

export function countLines(source: string): number {
  if (source.length === 0) return 0;
  return source.split("\n").length;
}

export function countChars(source: string): number {
  return source.length;
}

// Classic LCS-based line diff. Good enough for source files up to a few
// thousand lines. For pathologically large inputs, falls back to a fast
// O(n) positional comparison instead of the O(n*m) LCS table, so the
// browser tab never locks up on a huge or heavily-fragmented file.
export function diffLines(original: string, updated: string): DiffLine[] {
  const a = original.length ? original.split("\n") : [];
  const b = updated.length ? updated.split("\n") : [];
  const n = a.length;
  const m = b.length;

  const LCS_CELL_LIMIT = 4_000_000;
  if (n * m > LCS_CELL_LIMIT) {
    return positionalDiff(a, b);
  }

  // dp[i][j] = length of LCS of a[i..n) and b[j..m)
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      result.push({ type: "same", originalLine: i + 1, newLine: j + 1, text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: "remove", originalLine: i + 1, newLine: null, text: a[i] });
      i++;
    } else {
      result.push({ type: "add", originalLine: null, newLine: j + 1, text: b[j] });
      j++;
    }
  }
  while (i < n) {
    result.push({ type: "remove", originalLine: i + 1, newLine: null, text: a[i] });
    i++;
  }
  while (j < m) {
    result.push({ type: "add", originalLine: null, newLine: j + 1, text: b[j] });
    j++;
  }

  return result;
}

function positionalDiff(a: string[], b: string[]): DiffLine[] {
  const result: DiffLine[] = [];
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i++) {
    if (i < a.length && i < b.length && a[i] === b[i]) {
      result.push({ type: "same", originalLine: i + 1, newLine: i + 1, text: a[i] });
    } else {
      if (i < a.length) result.push({ type: "remove", originalLine: i + 1, newLine: null, text: a[i] });
      if (i < b.length) result.push({ type: "add", originalLine: null, newLine: i + 1, text: b[i] });
    }
  }
  return result;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
