import zlib from "zlib";

function decodePdfLiteralString(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!;
    if (ch === "\\" && i + 1 < raw.length) {
      const next = raw[i + 1]!;
      if (next === "n") {
        out += "\n";
        i++;
      } else if (next === "r") {
        out += "\r";
        i++;
      } else if (next === "t") {
        out += "\t";
        i++;
      } else if (next === "b") {
        out += "\b";
        i++;
      } else if (next === "f") {
        out += "\f";
        i++;
      } else if (next === "(" || next === ")" || next === "\\") {
        out += next;
        i++;
      } else if (/[0-7]/.test(next)) {
        const oct = raw.slice(i + 1, i + 4).match(/^[0-7]{1,3}/)?.[0] ?? "";
        if (oct) {
          out += String.fromCharCode(parseInt(oct, 8));
          i += oct.length;
        }
      } else {
        i++;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function decodePdfHexString(hex: string): string {
  const clean = hex.replace(/\s+/g, "");
  if (clean.length === 0) return "";
  const padded = clean.length % 2 === 0 ? clean : `${clean}0`;
  const bytes = Buffer.from(padded, "hex");
  // UTF-16BE BOM
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let out = "";
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      out += String.fromCharCode((bytes[i]! << 8) | bytes[i + 1]!);
    }
    return out;
  }
  return bytes.toString("latin1");
}

function extractTextFromContentStream(content: string): string[] {
  const lines: string[] = [];
  const btBlocks = content.match(/BT[\s\S]*?ET/g) ?? [];

  for (const block of btBlocks) {
    let currentLine = "";

    // Tokenize Tj, TJ, and line-break operators
    const tokenRegex =
      /\((?:\\.|[^\\()])*\)\s*Tj|\[(?:[^\[\]]*?)\]\s*TJ|<[0-9A-Fa-f\s]+>\s*Tj|\b(?:T\*|Td|TD)\b/g;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(block)) !== null) {
      const token = match[0];

      if (token === "T*" || token === "Td" || token === "TD") {
        if (currentLine.trim()) {
          lines.push(currentLine.trim());
          currentLine = "";
        }
        continue;
      }

      if (token.endsWith("TJ")) {
        const inner = token.slice(1, token.lastIndexOf("]"));
        const partRegex = /\((?:\\.|[^\\()])*\)|<[0-9A-Fa-f\s]+>|-?\d+(?:\.\d+)?/g;
        let partMatch: RegExpExecArray | null;
        while ((partMatch = partRegex.exec(inner)) !== null) {
          const part = partMatch[0];
          if (part.startsWith("(")) {
            currentLine += decodePdfLiteralString(part.slice(1, -1));
          } else if (part.startsWith("<")) {
            currentLine += decodePdfHexString(part.slice(1, -1));
          } else {
            const kerning = Number(part);
            if (!Number.isNaN(kerning) && kerning < -180) {
              currentLine += " ";
            }
          }
        }
      } else if (token.startsWith("(")) {
        const lastParen = token.lastIndexOf(")");
        currentLine += decodePdfLiteralString(token.slice(1, lastParen));
      } else if (token.startsWith("<")) {
        const lastAngle = token.lastIndexOf(">");
        currentLine += decodePdfHexString(token.slice(1, lastAngle));
      }
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }
  }

  return lines;
}

/**
 * Extracts selectable text from standard text-based PDFs (including FlateDecode streams)
 * without external native/canvas dependencies.
 */
export function extractTextFromPdfBuffer(buffer: Buffer): string {
  const latin1 = buffer.toString("latin1");
  const allLines: string[] = [];

  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(latin1)) !== null) {
    const streamRaw = match[1];
    if (!streamRaw) continue;

    // Look back up to 250 chars to inspect dictionary for /FlateDecode
    const dictStart = Math.max(0, match.index - 250);
    const dictSlice = latin1.slice(dictStart, match.index);
    const isFlate = /\/FlateDecode\b/.test(dictSlice);

    let decodedContent = "";
    const streamBytes = Buffer.from(streamRaw, "latin1");

    if (isFlate) {
      try {
        decodedContent = zlib.inflateSync(streamBytes).toString("latin1");
      } catch {
        try {
          decodedContent = zlib.inflateRawSync(streamBytes).toString("latin1");
        } catch {
          continue;
        }
      }
    } else {
      decodedContent = streamRaw;
    }

    if (decodedContent.includes("BT") && decodedContent.includes("ET")) {
      allLines.push(...extractTextFromContentStream(decodedContent));
    }
  }

  // Fallback for uncompressed PDFs without standard stream newlines
  if (allLines.length === 0 && latin1.includes("BT") && latin1.includes("ET")) {
    allLines.push(...extractTextFromContentStream(latin1));
  }

  return allLines
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

