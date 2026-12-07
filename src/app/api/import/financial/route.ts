import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { financialAccounts, financialTransactions } from "@/db/schema";
import { requirePermission } from "@/lib/tenant/context";
import { logAudit } from "@/lib/security/audit";
import { ensureFinancialDefaults } from "@/modules/financial/service";
import { extractTextFromPdfBuffer } from "@/lib/import/pdf-text-extractor";
import {
  decodeCsvBuffer,
  parseFinancialImportCsv,
  parseFinancialImportPdfText,
  type ParsedFinancialRow,
} from "@/lib/import/parsers";

export async function POST(request: NextRequest) {
  try {
    const ctx = await requirePermission("financial:write");
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const mode = String(formData.get("mode") || "preview");
    const rawDefaultType = String(formData.get("defaultType") || "auto");
    const defaultType: "auto" | "expense" | "income" =
      rawDefaultType === "expense" || rawDefaultType === "income"
        ? rawDefaultType
        : "auto";

    if (!file) {
      return NextResponse.json(
        { error: "Selecione um arquivo CSV ou PDF para importar." },
        { status: 400 }
      );
    }

    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "O arquivo excede o limite de 8 MB." },
        { status: 400 }
      );
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    let parsedRows: ParsedFinancialRow[] = [];

    if (isPdf) {
      const arrayBuf = await file.arrayBuffer();
      const text = extractTextFromPdfBuffer(Buffer.from(arrayBuf));
      if (!text.trim()) {
        return NextResponse.json(
          {
            error:
              "Não foi possível extrair texto deste PDF (pode ser uma imagem escaneada). Exporte como CSV ou PDF com texto selecionável.",
          },
          { status: 400 }
        );
      }
      parsedRows = parseFinancialImportPdfText(text, defaultType);
      if (parsedRows.length === 0) {
        return NextResponse.json(
          {
            error:
              "Nenhum lançamento com data e valor foi identificado no texto deste PDF. Verifique o layout ou importe via CSV.",
          },
          { status: 400 }
        );
      }
    } else {
      const text = decodeCsvBuffer(await file.arrayBuffer());
      parsedRows = parseFinancialImportCsv(text, defaultType);
      if (parsedRows.length === 0) {
        return NextResponse.json(
          { error: "Nenhum lançamento encontrado no arquivo CSV." },
          { status: 400 }
        );
      }
    }

    const validRows = parsedRows.filter((r) => r.valid);

    if (mode === "preview") {
      return NextResponse.json({
        success: true,
        data: {
          sourceType: isPdf ? "pdf" : "csv",
          totalRows: parsedRows.length,
          validCount: validRows.length,
          invalidCount: parsedRows.length - validRows.length,
          rows: parsedRows.slice(0, 100),
        },
      });
    }

    // Commit mode
    await ensureFinancialDefaults(ctx.organizationId);
    const db = getDb();
    const [account] = await db
      .select({ id: financialAccounts.id })
      .from(financialAccounts)
      .where(
        and(
          eq(financialAccounts.organizationId, ctx.organizationId),
          isNull(financialAccounts.deletedAt)
        )
      )
      .orderBy(asc(financialAccounts.createdAt))
      .limit(1);

    if (!account) {
      return NextResponse.json(
        { error: "Nenhuma conta financeira ativa encontrada." },
        { status: 400 }
      );
    }

    const now = new Date();
    const rowsToInsert = validRows.map((row) => ({
      organizationId: ctx.organizationId,
      type: row.type,
      description: row.description,
      amountCents: row.amountCents,
      discountCents: 0,
      interestCents: 0,
      fineCents: 0,
      paidAmountCents: row.status === "paid" ? row.amountCents : 0,
      status: row.status,
      paymentMethod: row.paymentMethod,
      dueDate: row.dueDate,
      paidAt: row.status === "paid" ? now : null,
      accountId: account.id,
      notes: row.notes || (isPdf ? "Importado via PDF" : "Importado via CSV"),
      createdByUserId: ctx.userId,
    }));

    const CHUNK_SIZE = 100;
    for (let i = 0; i < rowsToInsert.length; i += CHUNK_SIZE) {
      await db
        .insert(financialTransactions)
        .values(rowsToInsert.slice(i, i + CHUNK_SIZE));
    }
    const importedCount = rowsToInsert.length;

    await logAudit({
      organizationId: ctx.organizationId,
      actorUserId: ctx.userId,
      action: "financial.imported",
      resourceType: "financial_transaction",
      metadata: {
        sourceType: isPdf ? "pdf" : "csv",
        importedCount,
        totalRows: parsedRows.length,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        importedCount,
        invalidCount: parsedRows.length - validRows.length,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erro ao importar lançamentos financeiros.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

