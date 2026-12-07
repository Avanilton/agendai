"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { ParsedClientRow } from "@/lib/import/parsers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

interface ImportClientsModalProps {
  open: boolean;
  onClose: () => void;
}

const CLIENTS_CSV_TEMPLATE = [
  "cód. cliente,nome,cpf/cnpj,telefone,whatsapp,dt nascimento,email,origem,tags,status,endereço,obs,dt importação,usuario importação",
  "CLI-001,Maria Silva,123.456.789-00,(11) 99999-0001,(11) 99999-0001,15/05/1992,maria@exemplo.com,Instagram,VIP|Recorrente,ativo,Rua das Flores 100,Cliente preferencial,,",
].join("\r\n");

export function ImportClientsModal({ open, onClose }: ImportClientsModalProps) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [importing, setImporting] = useState(false);
  const [preview, setPreview] = useState<{
    totalRows: number;
    validCount: number;
    invalidCount: number;
    rows: ParsedClientRow[];
    importedByDefault: string;
  } | null>(null);

  function handleDownloadTemplate() {
    const blob = new Blob([`\uFEFF${CLIENTS_CSV_TEMPLATE}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modelo-importacao-clientes.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(null);
    setLoadingPreview(true);

    try {
      const fd = new FormData();
      fd.append("file", selected);
      fd.append("mode", "preview");
      const res = await fetch("/api/import/clients", {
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
      toast.error("Erro ao processar arquivo.");
    } finally {
      setLoadingPreview(false);
      e.target.value = "";
    }
  }

  async function handleConfirmImport() {
    if (!file) return;
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mode", "commit");
      const res = await fetch("/api/import/clients", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Erro ao importar clientes.");
        setImporting(false);
        return;
      }

      const { importedCount, skippedDuplicates } = json.data;
      toast.success(
        skippedDuplicates > 0
          ? `${importedCount} cliente(s) importado(s)! (${skippedDuplicates} duplicado(s) ignorado(s)).`
          : `${importedCount} cliente(s) importado(s) com sucesso!`
      );
      setFile(null);
      setPreview(null);
      onClose();
      router.refresh();
    } catch {
      toast.error("Erro ao enviar importação.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Importar Clientes (CSV)"
      description="Os campos são lidos na ordem do formulário. Data e usuário de importação são gravados automaticamente se ficarem em branco."
      className="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-3.5 text-xs text-[#142B4F] space-y-2">
          <p className="font-bold">Ordem esperada das colunas no CSV:</p>
          <p className="font-mono text-[11px] text-[#2563EB] break-words">
            cód. cliente, nome, cpf/cnpj, telefone, whatsapp, dt nascimento, email, origem, tags, status, endereço, obs, dt importação, usuario importação
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleDownloadTemplate}
          >
            <Download className="h-3.5 w-3.5" />
            Baixar planilha modelo (.csv)
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-[#2563EB]/40 bg-[#EAF2FF]/40 px-4 py-3 text-xs font-bold text-[#142B4F] hover:border-[#2563EB]">
            <Upload className="h-4 w-4 text-[#2563EB]" />
            {file ? file.name : "Selecionar arquivo CSV de clientes"}
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {loadingPreview && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
              <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
              Analisando arquivo...
            </span>
          )}
        </div>

        {preview && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="default">
                <FileSpreadsheet className="h-3 w-3" />
                {preview.totalRows} linha(s)
              </Badge>
              <Badge variant="success">{preview.validCount} válida(s)</Badge>
              {preview.invalidCount > 0 && (
                <Badge variant="destructive">
                  {preview.invalidCount} com erro
                </Badge>
              )}
              <span className="text-[#64748B]">
                Usuário padrão: <strong>{preview.importedByDefault}</strong>
              </span>
            </div>

            <div className="max-h-64 overflow-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 border-b border-slate-200 bg-[#F5F7FA] uppercase text-[#64748B]">
                  <tr>
                    <th className="px-2.5 py-2">Cód.</th>
                    <th className="px-2.5 py-2">Nome</th>
                    <th className="px-2.5 py-2">CPF/CNPJ</th>
                    <th className="px-2.5 py-2">WhatsApp</th>
                    <th className="px-2.5 py-2">E-mail</th>
                    <th className="px-2.5 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {preview.rows.map((r) => (
                    <tr
                      key={r.lineNumber}
                      className={r.valid ? undefined : "bg-red-50/70"}
                    >
                      <td className="px-2.5 py-2 text-[#64748B]">
                        {r.clientCode || "—"}
                      </td>
                      <td className="px-2.5 py-2 font-semibold text-[#142B4F]">
                        {r.name || "—"}
                      </td>
                      <td className="px-2.5 py-2 text-[#64748B]">
                        {r.cpf || "—"}
                      </td>
                      <td className="px-2.5 py-2 text-[#64748B]">
                        {r.whatsapp || r.phone || "—"}
                      </td>
                      <td className="px-2.5 py-2 text-[#64748B]">
                        {r.email || "—"}
                      </td>
                      <td className="px-2.5 py-2">
                        {r.valid ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            OK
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

