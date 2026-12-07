"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { ParsedFinancialRow } from "@/lib/import/parsers";
import { formatCurrencyBRL } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";

interface ImportFinancialModalProps {
  open: boolean;
  onClose: () => void;
}

const FINANCIAL_CSV_TEMPLATE = [
  "tipo,descrição,valor,vencimento,status,forma de pagamento,obs",
  "pagar,Aluguel da sala,1800.00,10/12/2026,pendente,pix,Vencimento mensal",
  "receber,Mensalidade Cliente João,150.00,15/12/2026,pago,pix,Plano mensal",
].join("\r\n");

export function ImportFinancialModal({
  open,
  onClose,
}: ImportFinancialModalProps) {
  const router = useRouter();
  const [defaultType, setDefaultType] = useState<"auto" | "expense" | "income">(
    "auto"
  );
  const [file, setFile] = useState<File | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [importing, setImporting] = useState(false);
  const [preview, setPreview] = useState<{
    sourceType: "csv" | "pdf";
    totalRows: number;
    validCount: number;
    invalidCount: number;
    rows: ParsedFinancialRow[];
  } | null>(null);

  function handleDownloadTemplate() {
    const blob = new Blob([`\uFEFF${FINANCIAL_CSV_TEMPLATE}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modelo-contas-pagar-receber.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function parseSelectedFile(
    selected: File,
    nextDefaultType: "auto" | "expense" | "income"
  ) {
    setLoadingPreview(true);
    setPreview(null);
    try {
      const fd = new FormData();
      fd.append("file", selected);
      fd.append("mode", "preview");
      fd.append("defaultType", nextDefaultType);
      const res = await fetch("/api/import/financial", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Não foi possível ler o arquivo.");
        setFile(null);
      } else {
        setPreview(json.data);
      }
    } catch {
      toast.error("Erro ao analisar arquivo.");
    } finally {
      setLoadingPreview(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    await parseSelectedFile(selected, defaultType);
    e.target.value = "";
  }

  async function handleConfirmImport() {
    if (!file) return;
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mode", "commit");
      fd.append("defaultType", defaultType);
      const res = await fetch("/api/import/financial", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Erro ao importar lançamentos.");
        setImporting(false);
        return;
      }

      toast.success(
        `${json.data.importedCount} lançamento(s) importado(s) para o Financeiro!`
      );
      setFile(null);
      setPreview(null);
      onClose();
      router.refresh();
    } catch {
      toast.error("Erro ao confirmar importação.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Importar Contas a Pagar e Receber (CSV ou PDF)"
      description="Envie planilhas CSV ou relatórios em PDF com texto selecionável para importar seus lançamentos financeiros."
      className="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-[#F5F7FA] p-3.5 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="imp-fin-type">Tipo padrão dos lançamentos</Label>
            <select
              id="imp-fin-type"
              value={defaultType}
              onChange={(e) => {
                const next = e.target.value as typeof defaultType;
                setDefaultType(next);
                if (file) {
                  void parseSelectedFile(file, next);
                }
              }}
              className="flex h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-[#142B4F]"
            >
              <option value="auto">Detectar automaticamente (Pagar / Receber)</option>
              <option value="expense">Contas a Pagar (Despesas)</option>
              <option value="income">Contas a Receber (Receitas)</option>
            </select>
          </div>
          <div className="flex items-end justify-start sm:justify-end">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleDownloadTemplate}
            >
              <Download className="h-3.5 w-3.5" />
              Baixar modelo CSV
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-[#2563EB]/40 bg-[#EAF2FF]/40 px-4 py-3 text-xs font-bold text-[#142B4F] hover:border-[#2563EB]">
            <Upload className="h-4 w-4 text-[#2563EB]" />
            {file ? file.name : "Selecionar arquivo CSV ou PDF"}
            <input
              type="file"
              accept=".csv,text/csv,application/pdf,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {loadingPreview && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
              <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
              Extraindo lançamentos...
            </span>
          )}
        </div>

        {preview && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="outline" className="uppercase">
                <FileText className="h-3 w-3" />
                {preview.sourceType}
              </Badge>
              <Badge variant="default">{preview.totalRows} linha(s)</Badge>
              <Badge variant="success">{preview.validCount} válida(s)</Badge>
              {preview.invalidCount > 0 && (
                <Badge variant="destructive">
                  {preview.invalidCount} com erro
                </Badge>
              )}
            </div>

            <div className="max-h-64 overflow-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 border-b border-slate-200 bg-[#F5F7FA] uppercase text-[#64748B]">
                  <tr>
                    <th className="px-2.5 py-2">Tipo</th>
                    <th className="px-2.5 py-2">Descrição</th>
                    <th className="px-2.5 py-2">Vencimento</th>
                    <th className="px-2.5 py-2 text-right">Valor</th>
                    <th className="px-2.5 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {preview.rows.map((r) => (
                    <tr
                      key={r.lineNumber}
                      className={r.valid ? undefined : "bg-red-50/70"}
                    >
                      <td className="px-2.5 py-2">
                        <Badge
                          variant={r.type === "income" ? "success" : "destructive"}
                          className="text-[10px]"
                        >
                          {r.type === "income" ? "Receber" : "Pagar"}
                        </Badge>
                      </td>
                      <td className="px-2.5 py-2 font-semibold text-[#142B4F]">
                        {r.description || "—"}
                      </td>
                      <td className="px-2.5 py-2 text-[#64748B]">
                        {r.dueDate.split("-").reverse().join("/")}
                      </td>
                      <td className="px-2.5 py-2 text-right font-bold text-[#142B4F]">
                        {formatCurrencyBRL(r.amountCents)}
                      </td>
                      <td className="px-2.5 py-2">
                        {r.valid ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            {r.status === "paid" ? "Pago" : "Pendente"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                            <XCircle className="h-3 w-3" />
                            {r.error}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={!preview || preview.validCount === 0 || importing}
            onClick={handleConfirmImport}
          >
            {importing && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirmar importação ({preview?.validCount ?? 0})
          </Button>
        </div>
      </div>
    </Modal>
  );
}

