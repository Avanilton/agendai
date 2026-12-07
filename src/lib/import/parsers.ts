export interface ParsedClientRow {
  lineNumber: number;
  clientCode: string;
  name: string;
  cpf: string;
  phone: string;
  whatsapp: string;
  birthDate: string; // YYYY-MM-DD or ""
  email: string;
  origin: string;
  tags: string[];
  status: "active" | "inactive" | "blocked";
  address: string;
  notes: string;
  importedAtRaw: string;
  importedByRaw: string;
  valid: boolean;
  error?: string;
}

export interface ParsedFinancialRow {
  lineNumber: number;
  type: "income" | "expense";
  description: string;
  amountCents: number;
  dueDate: string; // YYYY-MM-DD
  status: "pending" | "paid" | "partial" | "cancelled";
  paymentMethod:
    | "pix"
    | "cash"
    | "credit_card"
    | "debit_card"
    | "bank_transfer"
    | "other";
  notes: string;
  valid: boolean;
  error?: string;
}

/**
 * Decodes a CSV binary buffer as UTF-8, automatically falling back to Windows-1252
 * (ISO-8859-1 / ANSI — standard Excel Brazil export) if invalid UTF-8 bytes are detected.
 * Preserves all Portuguese accents (á, à, â, ã, é, ê, í, ó, ô, õ, ú, ç).
 */
export function decodeCsvBuffer(input: ArrayBuffer | Uint8Array): string {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  // UTF-8 BOM
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder("utf-8").decode(bytes);
  }
  const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  if (utf8.includes("\uFFFD")) {
    return new TextDecoder("windows-1252").decode(bytes);
  }
  return utf8;
}

/**
 * RFC-4180 compliant CSV line splitter supporting comma or semicolon delimiters.
 */
export function parseCsvRows(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "").trim();
  if (!clean) return [];

  const firstLine = clean.split(/\r?\n/)[0] ?? "";
  const semiCount = (firstLine.match(/;/g) ?? []).length;
  const commaCount = (firstLine.match(/,/g) ?? []).length;
  const delimiter = semiCount > commaCount ? ";" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]!;
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);

  return rows;
}

export function normalizeDateToIso(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  // YYYY-MM-DD (optionally with time)
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const brMatch = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (brMatch) {
    const dd = brMatch[1]!.padStart(2, "0");
    const mm = brMatch[2]!.padStart(2, "0");
    const yyyy = brMatch[3]!;
    return `${yyyy}-${mm}-${dd}`;
  }

  return "";
}

export function parseMoneyToCents(raw: string): number {
  const cleaned = raw
    .replace(/R\$/gi, "")
    .replace(/\s+/g, "")
    .replace(/[^\d.,\-]/g, "");
  if (!cleaned) return 0;

  let normalized = cleaned;
  if (cleaned.includes(",") && cleaned.includes(".")) {
    // 1.234,56 -> 1234.56
    if (cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")) {
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (cleaned.includes(",")) {
    normalized = cleaned.replace(",", ".");
  }

  const num = Number(normalized);
  if (Number.isNaN(num)) return 0;
  return Math.round(Math.abs(num) * 100);
}

function normalizeClientStatus(raw: string): "active" | "inactive" | "blocked" {
  const v = raw.trim().toLowerCase();
  if (v === "inactive" || v === "inativo" || v === "inativa") return "inactive";
  if (v === "blocked" || v === "bloqueado" || v === "bloqueada") return "blocked";
  return "active";
}

function normalizeFinancialStatus(
  raw: string
): "pending" | "paid" | "partial" | "cancelled" {
  const v = raw.trim().toLowerCase();
  if (v.includes("pag") || v === "paid" || v.includes("quitad") || v.includes("recebid")) {
    return "paid";
  }
  if (v.includes("parcial") || v === "partial") return "partial";
  if (v.includes("cancel")) return "cancelled";
  return "pending";
}

function normalizePaymentMethod(
  raw: string
): "pix" | "cash" | "credit_card" | "debit_card" | "bank_transfer" | "other" {
  const v = raw.trim().toLowerCase();
  if (v.includes("pix")) return "pix";
  if (v.includes("dinheiro") || v === "cash" || v.includes("espécie")) return "cash";
  if (v.includes("créd") || v.includes("cred")) return "credit_card";
  if (v.includes("déb") || v.includes("deb")) return "debit_card";
  if (v.includes("transf") || v.includes("ted") || v.includes("doc") || v.includes("boleto")) {
    return "bank_transfer";
  }
  return "other";
}

function normalizeFinancialType(
  raw: string,
  defaultType: "auto" | "expense" | "income"
): "income" | "expense" {
  const v = raw.trim().toLowerCase();
  if (
    v.includes("pagar") ||
    v.includes("desp") ||
    v === "expense" ||
    v.includes("saída") ||
    v.includes("saida") ||
    v === "d" ||
    v === "-"
  ) {
    return "expense";
  }
  if (
    v.includes("receb") ||
    v.includes("receit") ||
    v === "income" ||
    v.includes("entrada") ||
    v === "c" ||
    v === "+"
  ) {
    return "income";
  }
  return defaultType === "income" ? "income" : "expense";
}

/**
 * Parses Clients CSV strictly in the exact form order requested:
 * 0: cód. cliente
 * 1: nome
 * 2: cpf/cnpj
 * 3: telefone
 * 4: whatsapp
 * 5: dt nascimento
 * 6: email
 * 7: origem
 * 8: tags
 * 9: status
 * 10: endereço
 * 11: obs
 * 12: dt importação
 * 13: usuario importação
 */
function stripAccents(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function parseClientsImportCsv(csvText: string): ParsedClientRow[] {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) return [];

  const headerNorm = rows[0]!.map(stripAccents);
  const firstJoined = headerNorm.join(" ");
  const hasHeader =
    firstJoined.includes("nome") ||
    firstJoined.includes("cod") ||
    firstJoined.includes("cpf");
  const startIdx = hasHeader ? 1 : 0;

  let idxCode = 0;
  let idxName = 1;
  let idxCpf = 2;
  let idxPhone = 3;
  let idxWhats = 4;
  let idxBirth = 5;
  let idxEmail = 6;
  let idxOrigin = 7;
  let idxTags = 8;
  let idxStatus = 9;
  let idxAddress = 10;
  let idxNotes = 11;
  let idxImportDate = 12;
  let idxImportUser = 13;

  if (hasHeader) {
    const findCol = (pred: (h: string) => boolean, fallback: number) => {
      const idx = headerNorm.findIndex(pred);
      return idx >= 0 ? idx : fallback;
    };
    idxCode = findCol((h) => h.includes("cod"), -1);
    idxName = findCol((h) => h.includes("nome") && !h.includes("usuario"), 1);
    idxCpf = findCol((h) => h.includes("cpf") || h.includes("cnpj"), -1);
    idxPhone = findCol((h) => h.includes("tel") || h.includes("fone"), -1);
    idxWhats = findCol((h) => h.includes("whats"), -1);
    idxBirth = findCol((h) => h.includes("nasc"), -1);
    idxEmail = findCol((h) => h.includes("email") || h.includes("e-mail"), -1);
    idxOrigin = findCol((h) => h.includes("origem"), -1);
    idxTags = findCol((h) => h.includes("tag"), -1);
    idxStatus = findCol((h) => h.includes("status") || h.includes("situa"), -1);
    idxAddress = findCol((h) => h.includes("endere"), -1);
    idxNotes = findCol((h) => h.includes("obs") || h.includes("nota"), -1);
    idxImportDate = findCol(
      (h) =>
        (h.includes("dt") || h.includes("data")) &&
        (h.includes("import") || h.includes("cadastr")),
      -1
    );
    idxImportUser = findCol(
      (h) =>
        h.includes("usuario") ||
        h.includes("user") ||
        (h.includes("import") && !h.includes("dt") && !h.includes("data")),
      -1
    );
  }

  const getCol = (cols: string[], idx: number) =>
    idx >= 0 ? (cols[idx] ?? "").trim() : "";

  const seenEmails = new Set<string>();
  const result: ParsedClientRow[] = [];

  for (let i = startIdx; i < rows.length; i++) {
    const cols = rows[i]!;
    const clientCode = getCol(cols, idxCode);
    const name = getCol(cols, idxName);
    const cpf = getCol(cols, idxCpf);
    const phone = getCol(cols, idxPhone);
    const whatsapp = getCol(cols, idxWhats) || phone;
    const birthDateRaw = getCol(cols, idxBirth);
    const birthDate = normalizeDateToIso(birthDateRaw);
    const email = getCol(cols, idxEmail).toLowerCase();
    const origin = getCol(cols, idxOrigin);
    const tagsRaw = getCol(cols, idxTags);
    const tags = tagsRaw
      ? tagsRaw
          .split(/[|;,]/)
          .map((t) => t.trim())
          .filter(Boolean)
      : [];
    const status = normalizeClientStatus(getCol(cols, idxStatus) || "active");
    const address = getCol(cols, idxAddress);
    const notes = getCol(cols, idxNotes);
    const importedAtRaw = getCol(cols, idxImportDate);
    const importedByRaw = getCol(cols, idxImportUser);

    let error: string | undefined;
    if (name.length < 2) {
      error = "Nome obrigatório (mín. 2 caracteres).";
    } else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error = "E-mail inválido.";
    } else if (email && seenEmails.has(email)) {
      error = "E-mail duplicado no arquivo.";
    } else if (birthDateRaw && !birthDate) {
      error = "Data de nascimento inválida (use DD/MM/AAAA ou AAAA-MM-DD).";
    }

    if (email && !error) seenEmails.add(email);

    result.push({
      lineNumber: i + 1,
      clientCode,
      name,
      cpf,
      phone,
      whatsapp,
      birthDate,
      email,
      origin,
      tags,
      status,
      address,
      notes,
      importedAtRaw,
      importedByRaw,
      valid: !error,
      error,
    });
  }

  return result;
}

/**
 * Parses Financial (Contas a Pagar e Receber) CSV.
 * Supports header-based column mapping OR standard order:
 * tipo, descrição, valor, vencimento, status, forma de pagamento, obs
 */
export function parseFinancialImportCsv(
  csvText: string,
  defaultType: "auto" | "expense" | "income" = "auto"
): ParsedFinancialRow[] {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) return [];

  const headerLower = rows[0]!.map((h) => h.toLowerCase());
  const hasHeader = headerLower.some(
    (h) =>
      h.includes("descri") ||
      h.includes("valor") ||
      h.includes("venc") ||
      h.includes("tipo")
  );

  let idxType = 0;
  let idxDesc = 1;
  let idxAmount = 2;
  let idxDue = 3;
  let idxStatus = 4;
  let idxPay = 5;
  let idxNotes = 6;

  if (hasHeader) {
    const find = (pred: (h: string) => boolean, fallback: number) => {
      const found = headerLower.findIndex(pred);
      return found >= 0 ? found : fallback;
    };
    idxType = find((h) => h.includes("tipo"), -1);
    idxDesc = find((h) => h.includes("descri") || h.includes("hist") || h.includes("título") || h.includes("titulo"), 0);
    idxAmount = find((h) => h.includes("valor") || h.includes("amount") || h.includes("total"), 2);
    idxDue = find((h) => h.includes("venc") || h.includes("data") || h.includes("due"), 3);
    idxStatus = find((h) => h.includes("status") || h.includes("situa"), 4);
    idxPay = find((h) => h.includes("pag") || h.includes("forma") || h.includes("método") || h.includes("metodo"), 5);
    idxNotes = find((h) => h.includes("obs") || h.includes("nota"), 6);
  }

  const startIdx = hasHeader ? 1 : 0;
  const todayIso = new Date().toISOString().slice(0, 10);
  const result: ParsedFinancialRow[] = [];

  for (let i = startIdx; i < rows.length; i++) {
    const cols = rows[i]!;
    const rawType = idxType >= 0 ? cols[idxType] ?? "" : "";
    const description = (cols[idxDesc] ?? "").trim();
    const rawAmount = (cols[idxAmount] ?? "").trim();
    const amountCents = parseMoneyToCents(rawAmount);
    const rawDue = (cols[idxDue] ?? "").trim();
    const dueDate = normalizeDateToIso(rawDue) || todayIso;
    const status = normalizeFinancialStatus(cols[idxStatus] ?? "pending");
    const paymentMethod = normalizePaymentMethod(cols[idxPay] ?? "pix");
    const notes = (cols[idxNotes] ?? "").trim();

    const type = normalizeFinancialType(
      rawType || (rawAmount.startsWith("-") ? "expense" : ""),
      defaultType
    );

    let error: string | undefined;
    if (description.length < 2) {
      error = "Descrição obrigatória.";
    } else if (amountCents <= 0) {
      error = "Valor inválido ou zerado.";
    }

    result.push({
      lineNumber: i + 1,
      type,
      description,
      amountCents,
      dueDate,
      status,
      paymentMethod,
      notes,
      valid: !error,
      error,
    });
  }

  return result;
}

/**
 * Extracts Contas a Pagar / Receber rows from text extracted from a PDF report/table.
 * Matches lines containing a date (DD/MM/YYYY or YYYY-MM-DD) and a monetary value.
 */
export function parseFinancialImportPdfText(
  pdfText: string,
  defaultType: "auto" | "expense" | "income" = "auto"
): ParsedFinancialRow[] {
  const lines = pdfText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const result: ParsedFinancialRow[] = [];

  const dateRegex = /(\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})/;
  const moneyRegex = /(-?\s*(?:R\$\s*)?\d{1,3}(?:\.\d{3})*,\d{2}|-?\s*(?:R\$\s*)?\d+\.\d{2})/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const dateMatch = line.match(dateRegex);
    const moneyMatch = line.match(moneyRegex);

    if (!dateMatch || !moneyMatch) continue;

    const dueDate = normalizeDateToIso(dateMatch[1]!);
    const rawMoney = moneyMatch[1]!;
    const amountCents = parseMoneyToCents(rawMoney);
    if (!dueDate || amountCents <= 0) continue;

    const lower = line.toLowerCase();
    let type: "income" | "expense" =
      defaultType === "income" ? "income" : "expense";
    if (
      rawMoney.trim().startsWith("-") ||
      lower.includes("pagar") ||
      lower.includes("despesa") ||
      lower.includes("débito") ||
      lower.includes("debito")
    ) {
      type = "expense";
    } else if (
      lower.includes("receber") ||
      lower.includes("receita") ||
      lower.includes("crédito") ||
      lower.includes("credito")
    ) {
      type = "income";
    }

    const status = normalizeFinancialStatus(
      lower.includes("pago") || lower.includes("quitad") || lower.includes("recebid")
        ? "paid"
        : lower.includes("cancel")
          ? "cancelled"
          : "pending"
    );

    const paymentMethod = normalizePaymentMethod(line);

    const description = line
      .replace(dateMatch[0], "")
      .replace(moneyMatch[0], "")
      .replace(/\b(pagar|receber|despesa|receita|pendente|pago|cancelado|pix)\b/gi, "")
      .replace(/[|;•]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    result.push({
      lineNumber: i + 1,
      type,
      description: description.length >= 2 ? description.slice(0, 160) : `Lançamento PDF #${result.length + 1}`,
      amountCents,
      dueDate,
      status,
      paymentMethod,
      notes: "Importado via PDF",
      valid: true,
    });
  }

  return result;
}

