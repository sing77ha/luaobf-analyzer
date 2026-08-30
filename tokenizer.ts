// A small, dependency-free scanner for Lua/Luau source text.
//
// This is NOT a full parser and never executes anything. Its only job is
// to walk the source character-by-character so the rest of the analyzer
// can tell the difference between "code" and "the inside of a string or
// comment". Without this step, a naive regex scan for keywords like
// `loadstring` would also match the word inside a comment or a string
// literal, producing noisy and misleading results.
//
// Output:
//  - `masked`: same length/line-structure as the input, but every string
//    literal body and every comment body is replaced with spaces. Safe
//    to run keyword/structure regexes against.
//  - `rawStrings`: every string literal found, with its raw (still
//    escaped) contents and line number, for the String Analyzer.

export interface RawStringLiteral {
  content: string; // literal body, unescaped-as-written (still has \n, \x41, etc. as text)
  line: number;
  startIndex: number;
  endIndex: number;
  quote: "'" | '"' | "long";
}

export interface TokenizeResult {
  masked: string;
  rawStrings: RawStringLiteral[];
  commentLines: number;
}

function lineAt(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) {
    if (source[i] === "\n") line++;
  }
  return line;
}

export function tokenize(source: string): TokenizeResult {
  const chars = source;
  const len = chars.length;
  const maskedArr: string[] = new Array(len);
  const rawStrings: RawStringLiteral[] = [];
  let commentLines = 0;

  let i = 0;
  let line = 1;
  // Precompute nothing fancy; track line count incrementally for speed.

  const isLongBracketStart = (pos: number): number | null => {
    // Returns the level of a long bracket opener [=*[  at pos, or null.
    if (chars[pos] !== "[") return null;
    let j = pos + 1;
    let level = 0;
    while (chars[j] === "=") {
      level++;
      j++;
    }
    if (chars[j] === "[") return level;
    return null;
  };

  const findLongBracketEnd = (pos: number, level: number): number => {
    // pos is index right after the opening bracket sequence.
    const closer = "]" + "=".repeat(level) + "]";
    const idx = chars.indexOf(closer, pos);
    return idx === -1 ? len : idx + closer.length;
  };

  while (i < len) {
    const ch = chars[i];

    // -- Comments --
    if (ch === "-" && chars[i + 1] === "-") {
      const afterDashes = i + 2;
      const longLevel = isLongBracketStart(afterDashes);
      const startLine = line;
      if (longLevel !== null) {
        const bracketLen = longLevel + 2;
        const contentStart = afterDashes + bracketLen;
        const end = findLongBracketEnd(contentStart, longLevel);
        for (let k = i; k < end; k++) {
          maskedArr[k] = chars[k] === "\n" ? "\n" : " ";
          if (chars[k] === "\n") line++;
        }
        commentLines += line - startLine + 1;
        i = end;
        continue;
      } else {
        // line comment, runs to end of line
        let end = chars.indexOf("\n", i);
        if (end === -1) end = len;
        for (let k = i; k < end; k++) maskedArr[k] = " ";
        commentLines += 1;
        i = end;
        continue;
      }
    }

    // -- Long strings [[ ]] / [=[ ]=] --
    if (ch === "[") {
      const longLevel = isLongBracketStart(i);
      if (longLevel !== null) {
        const bracketLen = longLevel + 2;
        const contentStart = i + bracketLen;
        const end = findLongBracketEnd(contentStart, longLevel);
        const closerLen = longLevel + 2;
        const contentEnd = Math.max(contentStart, end - closerLen);
        const content = chars.slice(contentStart, contentEnd);
        rawStrings.push({
          content,
          line,
          startIndex: i,
          endIndex: end,
          quote: "long"
        });
        for (let k = i; k < end; k++) {
          if (chars[k] === "\n") {
            maskedArr[k] = "\n";
            line++;
          } else {
            maskedArr[k] = " ";
          }
        }
        i = end;
        continue;
      }
    }

    // -- Quoted strings '...' or "..." --
    if (ch === "'" || ch === '"') {
      const quoteChar = ch;
      const startLine = line;
      const start = i;
      let j = i + 1;
      let content = "";
      while (j < len) {
        const c = chars[j];
        if (c === "\\") {
          content += c + (chars[j + 1] ?? "");
          j += 2;
          continue;
        }
        if (c === "\n") {
          // Unterminated string literal (Lua strings can't span lines
          // unescaped) - bail out and treat as code from here.
          break;
        }
        if (c === quoteChar) {
          j++;
          break;
        }
        content += c;
        j++;
      }
      const end = Math.min(j, len);
      rawStrings.push({
        content,
        line: startLine,
        startIndex: start,
        endIndex: end,
        quote: quoteChar
      });
      for (let k = start; k < end; k++) {
        maskedArr[k] = chars[k] === "\n" ? "\n" : " ";
      }
      i = end;
      continue;
    }

    // -- Ordinary code character --
    maskedArr[i] = ch;
    if (ch === "\n") line++;
    i++;
  }

  return {
    masked: maskedArr.join(""),
    rawStrings,
    commentLines
  };
}

export { lineAt };
