// Sanitization helpers. The analyzer only ever displays user-provided
// source as text -- it is never inserted as raw HTML and never executed.
// escapeHtml exists as defense in depth for any place we render code
// snippets inside dangerouslySetInnerHTML-free templates or copy text
// into contexts that could otherwise be misinterpreted.

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Maximum accepted source size for analysis (characters). Kept generous
// enough for real obfuscated scripts while preventing the browser tab
// from locking up on pathological input.
export const MAX_SOURCE_CHARS = 400_000;

// Maximum accepted uploaded file size in bytes.
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export interface FileValidationResult {
  ok: boolean;
  reason?: string;
}

export function validateUploadedFile(file: File): FileValidationResult {
  const allowedExtensions = [".lua", ".luau", ".txt"];
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = allowedExtensions.some((ext) => lowerName.endsWith(ext));

  if (!hasAllowedExtension) {
    return {
      ok: false,
      reason: "Only .lua, .luau, or .txt files are accepted."
    };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      reason: `File is too large. Maximum size is ${(MAX_UPLOAD_BYTES / (1024 * 1024)).toFixed(1)} MB.`
    };
  }

  return { ok: true };
}

export function truncateSource(source: string): { text: string; truncated: boolean } {
  if (source.length <= MAX_SOURCE_CHARS) {
    return { text: source, truncated: false };
  }
  return { text: source.slice(0, MAX_SOURCE_CHARS), truncated: true };
}
