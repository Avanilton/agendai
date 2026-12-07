import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { clients } from "@/db/schema";
import { requirePermission } from "@/lib/tenant/context";
import { logAudit } from "@/lib/security/audit";
import {
  decodeCsvBuffer,
  normalizeDateToIso,
  parseClientsImportCsv,
} from "@/lib/import/parsers";

export async function POST(request: NextRequest) {
  try {
    const ctx = await requirePermission("clients:write");
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const mode = String(formData.get("mode") || "preview");

    if (!file) {
      return NextResponse.json(
        { error: "Selecione um arquivo CSV para importar." },
        { status: 400 }
      );
    }

    if (file.size > 6 * 1024 * 1024) {
      return NextResponse.json(
        { error: "O arquivo excede o limite de 6 MB." },
        { status: 400 }
      );
    }

    const text = decodeCsvBuffer(await file.arrayBuffer());
    const parsedRows = parseClientsImportCsv(text);

    if (parsedRows.length === 0) {
      return NextResponse.json(
        { error: "Nenhuma linha encontrada no arquivo CSV." },
        { status: 400 }
      );
    }

    const validRows = parsedRows.filter((r) => r.valid);

    if (mode === "preview") {
      return NextResponse.json({
        success: true,
        data: {
          totalRows: parsedRows.length,
          validCount: validRows.length,
          invalidCount: parsedRows.length - validRows.length,
          rows: parsedRows.slice(0, 100),
          importedByDefault: ctx.userName,
        },
      });
    }

    // Commit mode
    const db = getDb();
    const existingRows = await db
      .select({
        clientCode: clients.clientCode,
        cpf: clients.cpf,
        email: clients.email,
      })
      .from(clients)
      .where(
        and(
          eq(clients.organizationId, ctx.organizationId),
          isNull(clients.deletedAt)
        )
      );

    const existingCodes = new Set(
      existingRows
        .map((r) => r.clientCode?.trim().toLowerCase())
        .filter(Boolean) as string[]
    );
    const existingCpfs = new Set(
      existingRows.map((r) => r.cpf?.trim()).filter(Boolean) as string[]
    );
    const existingEmails = new Set(
      existingRows
        .map((r) => r.email?.trim().toLowerCase())
        .filter(Boolean) as string[]
    );

    let importedCount = 0;
    let skippedDuplicates = 0;
    const now = new Date();
    const rowsToInsert: (typeof clients.$inferInsert)[] = [];

    for (const row of validRows) {
      const normalizedCode = row.clientCode.trim().toLowerCase();
      if (normalizedCode && existingCodes.has(normalizedCode)) {
        skippedDuplicates++;
        continue;
      }
      if (row.cpf && existingCpfs.has(row.cpf)) {
        skippedDuplicates++;
        continue;
      }
      if (row.email && existingEmails.has(row.email)) {
        skippedDuplicates++;
        continue;
      }

      const parsedImportIso = row.importedAtRaw
        ? normalizeDateToIso(row.importedAtRaw)
        : "";
      const importedAt = parsedImportIso
        ? new Date(`${parsedImportIso}T12:00:00-03:00`)
        : now;

      rowsToInsert.push({
        organizationId: ctx.organizationId,
        clientCode: row.clientCode || null,
        name: row.name,
        cpf: row.cpf || null,
        phone: row.phone || null,
        whatsapp: row.whatsapp || row.phone || null,
        birthDate: row.birthDate || null,
        email: row.email || null,
        origin: row.origin || "Importação CSV",
        tags: row.tags,
        status: row.status,
        address: row.address || null,
        notes: row.notes || null,
        contactPreferences: { whatsapp: true, email: true, sms: false },
        lgpdConsentAt: now,
        importedAt,
        importedByUserId: ctx.userId,
        importedByName: row.importedByRaw || ctx.userName,
      });

      if (normalizedCode) existingCodes.add(normalizedCode);
      if (row.cpf) existingCpfs.add(row.cpf);
      if (row.email) existingEmails.add(row.email);
      importedCount++;
    }

    const CHUNK_SIZE = 100;
    for (let i = 0; i < rowsToInsert.length; i += CHUNK_SIZE) {
      const chunk = rowsToInsert.slice(i, i + CHUNK_SIZE);
      await db.insert(clients).values(chunk);
    }

    await logAudit({
      organizationId: ctx.organizationId,
      actorUserId: ctx.userId,
      action: "clients.imported",
      resourceType: "client",
      metadata: {
        importedCount,
        skippedDuplicates,
        totalRows: parsedRows.length,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        importedCount,
        skippedDuplicates,
        invalidCount: parsedRows.length - validRows.length,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao importar clientes.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

