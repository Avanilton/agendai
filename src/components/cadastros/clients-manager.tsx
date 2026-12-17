"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Cake,
  Calendar,
  Eye,
  Keyboard,
  Loader2,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  createClientAction,
  deleteClientAction,
  updateClientAction,
} from "@/modules/clients/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { ImportClientsModal } from "@/components/import/import-clients-modal";

const PAGE_SIZE = 10;

export interface ClientRow {
  id: string;
  name: string;
  cpf: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  birthDate: string | null;
  address: string | null;
  notes: string | null;
  tags: string[];
  origin: string | null;
  status: "active" | "inactive" | "blocked";
  contactPreferences: { whatsapp?: boolean; email?: boolean; sms?: boolean };
  lgpdConsentAt: Date | string | null;
}

interface ClientsManagerProps {
  initialClients: ClientRow[];
  canWrite: boolean;
  canDelete: boolean;
}

const EMPTY_FORM = {
  name: "",
  cpf: "",
  phone: "",
  whatsapp: "",
  email: "",
  birthDate: "",
  address: "",
  notes: "",
  tagsText: "",
  origin: "",
  status: "active" as "active" | "inactive" | "blocked",
  whatsappOptIn: true,
  emailOptIn: true,
  lgpdConsent: true,
};

function isoToBrDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function brToIsoDate(br: string): string {
  const clean = br.trim();
  if (!clean) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
  const match = clean.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return "";
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function maskBrDate(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function ClientsManager({
  initialClients,
  canWrite,
  canDelete,
}: ClientsManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "blocked">("all");
  const [birthMonthOnly, setBirthMonthOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [birthDateMode, setBirthDateMode] = useState<"type" | "calendar">("type");
  const [saving, setSaving] = useState(false);

  const currentMonth = String(new Date().getMonth() + 1).padStart(2, "0");

  const filtered = useMemo(() => {
    const normalize = (s: string) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const q = normalize(search.trim());
    return initialClients.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (birthMonthOnly && (!c.birthDate || c.birthDate.slice(5, 7) !== currentMonth)) {
        return false;
      }
      if (!q) return true;
      return (
        normalize(c.name).includes(q) ||
        (c.email ? normalize(c.email).includes(q) : false) ||
        (c.phone?.toLowerCase().includes(q) ?? false) ||
        (c.whatsapp?.toLowerCase().includes(q) ?? false) ||
        (c.cpf?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [initialClients, search, statusFilter, birthMonthOnly, currentMonth]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedClients = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage]
  );

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setBirthDateMode("type");
    setModalOpen(true);
  }

  function openEdit(client: ClientRow) {
    setEditingId(client.id);
    setBirthDateMode("type");
    setForm({
      name: client.name,
      cpf: client.cpf ?? "",
      phone: client.phone ?? "",
      whatsapp: client.whatsapp ?? "",
      email: client.email ?? "",
      birthDate: isoToBrDate(client.birthDate ?? ""),
      address: client.address ?? "",
      notes: client.notes ?? "",
      tagsText: (client.tags ?? []).join(", "),
      origin: client.origin ?? "",
      status: client.status,
      whatsappOptIn: client.contactPreferences?.whatsapp ?? true,
      emailOptIn: client.contactPreferences?.email ?? true,
      lgpdConsent: Boolean(client.lgpdConsentAt),
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalizedBirthDate = brToIsoDate(form.birthDate);
    if (form.birthDate.trim() && !normalizedBirthDate) {
      toast.error("Data de nascimento inválida. Use o formato DD/MM/AAAA.");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name,
      cpf: form.cpf,
      phone: form.phone,
      whatsapp: form.whatsapp,
      email: form.email,
      birthDate: normalizedBirthDate,
      address: form.address,
      notes: form.notes,
      tags: form.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      origin: form.origin,
      status: form.status,
      whatsappOptIn: form.whatsappOptIn,
      emailOptIn: form.emailOptIn,
      lgpdConsent: form.lgpdConsent,
    };

    const result = editingId
      ? await updateClientAction(editingId, payload)
      : await createClientAction(payload);

    setSaving(false);
    if (!result.success) {
      toast.error(result.error || "Erro ao salvar cliente.");
      return;
    }

    toast.success(editingId ? "Cliente atualizado!" : "Cliente cadastrado!");
    setModalOpen(false);
    router.refresh();
  }

  async function handleDelete(client: ClientRow) {
    if (!window.confirm(`Deseja remover o cliente "${client.name}"?`)) return;
    const result = await deleteClientAction(client.id);
    if (!result.success) {
      toast.error(result.error || "Erro ao remover cliente.");
      return;
    }
    toast.success("Cliente removido.");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar por nome, telefone, e-mail ou CPF..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#142B4F]"
            aria-label="Filtrar por status"
          >
            <option value="all">Todos os status</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
            <option value="blocked">Bloqueados</option>
          </select>

          <Button
            type="button"
            variant={birthMonthOnly ? "accent" : "outline"}
            onClick={() => {
              setBirthMonthOnly((prev) => !prev);
              setPage(1);
            }}
          >
            <Cake className="h-4 w-4" />
            Aniversariantes do mês
          </Button>
        </div>

        {canWrite && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setImportModalOpen(true)}
            >
              <Upload className="h-4 w-4" />
              Importar clientes
            </Button>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Novo cliente
            </Button>
          </div>
        )}
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#2563EB]">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-base font-bold text-[#142B4F]">
              Nenhum cliente encontrado
            </h3>
            <p className="mt-1 text-sm text-[#64748B]">
              Cadastre seu primeiro cliente ou ajuste os filtros de busca.
            </p>
            {canWrite && (
              <Button className="mt-4" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Cadastrar cliente
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {paginatedClients.map((client) => (
              <Card
                key={client.id}
                onClick={() => router.push(`/app/clientes/${client.id}`)}
                className="cursor-pointer transition-colors hover:border-[#2563EB]/50"
              >
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#142B4F] hover:text-[#2563EB]">
                        {client.name}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {client.phone || client.whatsapp || "Sem telefone"}
                      </p>
                    </div>
                    <Badge
                      variant={
                        client.status === "active"
                          ? "success"
                          : client.status === "blocked"
                            ? "destructive"
                            : "outline"
                      }
                    >
                      {client.status === "active"
                        ? "Ativo"
                        : client.status === "blocked"
                          ? "Bloqueado"
                          : "Inativo"}
                    </Badge>
                  </div>
                  {client.email && (
                    <p className="text-xs text-[#64748B] truncate">{client.email}</p>
                  )}
                  <div
                    className="flex items-center justify-end gap-2 pt-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button size="sm" variant="secondary" asChild>
                      <Link href={`/app/clientes/${client.id}`}>
                        <Eye className="h-3.5 w-3.5" />
                        Ver ficha
                      </Link>
                    </Button>
                    {canWrite && (
                      <Button size="sm" variant="outline" onClick={() => openEdit(client)}>
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </Button>
                    )}
                    {canDelete && (
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(client)}>
                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs uppercase text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Cliente</th>
                    <th className="px-4 py-3 font-semibold">Contato</th>
                    <th className="px-4 py-3 font-semibold">Origem / Tags</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedClients.map((client) => (
                    <tr
                      key={client.id}
                      onClick={() => router.push(`/app/clientes/${client.id}`)}
                      className="cursor-pointer transition-colors hover:bg-[#EAF2FF]/40"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/app/clientes/${client.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-semibold text-[#142B4F] hover:text-[#2563EB] hover:underline"
                        >
                          {client.name}
                        </Link>
                        {client.birthDate && (
                          <p className="text-xs text-[#64748B]">
                            Nasc.: {client.birthDate.split("-").reverse().join("/")}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="flex items-center gap-1.5 text-xs text-[#142B4F]">
                          <Phone className="h-3.5 w-3.5 text-[#2563EB]" />
                          {client.whatsapp || client.phone || "—"}
                        </p>
                        <p className="text-xs text-[#64748B]">{client.email || "—"}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {client.origin && <Badge variant="outline">{client.origin}</Badge>}
                          {(client.tags ?? []).slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="default">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            client.status === "active"
                              ? "success"
                              : client.status === "blocked"
                                ? "destructive"
                                : "outline"
                          }
                        >
                          {client.status === "active"
                            ? "Ativo"
                            : client.status === "blocked"
                              ? "Bloqueado"
                              : "Inativo"}
                        </Badge>
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            asChild
                            aria-label={`Ver ficha de ${client.name}`}
                            title="Ver histórico completo do cliente"
                          >
                            <Link href={`/app/clientes/${client.id}`}>
                              <Eye className="h-4 w-4 text-[#2563EB]" />
                            </Link>
                          </Button>
                          {canWrite && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openEdit(client)}
                              aria-label={`Editar ${client.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(client)}
                              aria-label={`Remover ${client.name}`}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <PaginationBar
            page={safePage}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Editar cliente" : "Novo cliente"}
        description="Cadastro completo com proteção de duplicidade e consentimento LGPD."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="c-name">Nome completo *</Label>
              <Input
                id="c-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-cpf">CPF (opcional)</Label>
              <Input
                id="c-cpf"
                placeholder="000.000.000-00"
                value={form.cpf}
                onChange={(e) => setForm({ ...form, cpf: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="c-phone">Telefone</Label>
              <Input
                id="c-phone"
                placeholder="(11) 99999-9999"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-whatsapp">WhatsApp</Label>
              <Input
                id="c-whatsapp"
                placeholder="(11) 99999-9999"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <Label htmlFor="c-birth">Data de nascimento</Label>
                <button
                  type="button"
                  onClick={() => {
                    if (birthDateMode === "type") {
                      setForm((prev) => ({
                        ...prev,
                        birthDate: brToIsoDate(prev.birthDate),
                      }));
                      setBirthDateMode("calendar");
                    } else {
                      setForm((prev) => ({
                        ...prev,
                        birthDate: isoToBrDate(prev.birthDate),
                      }));
                      setBirthDateMode("type");
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB] hover:bg-[#EAF2FF] cursor-pointer"
                  title={
                    birthDateMode === "type"
                      ? "Escolher no calendário"
                      : "Digitar data manualmente"
                  }
                >
                  {birthDateMode === "type" ? (
                    <>
                      <Calendar className="h-3 w-3" />
                      Calendário
                    </>
                  ) : (
                    <>
                      <Keyboard className="h-3 w-3" />
                      Digitar
                    </>
                  )}
                </button>
              </div>
              {birthDateMode === "type" ? (
                <Input
                  id="c-birth"
                  type="text"
                  inputMode="numeric"
                  placeholder="DD/MM/AAAA"
                  maxLength={10}
                  value={form.birthDate}
                  onChange={(e) =>
                    setForm({ ...form, birthDate: maskBrDate(e.target.value) })
                  }
                />
              ) : (
                <Input
                  id="c-birth"
                  type="date"
                  value={form.birthDate}
                  onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="c-email">E-mail</Label>
              <Input
                id="c-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-origin">Origem do cliente</Label>
              <Input
                id="c-origin"
                placeholder="Instagram, Indicação, Google..."
                value={form.origin}
                onChange={(e) => setForm({ ...form, origin: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="c-tags">Tags (separadas por vírgula)</Label>
              <Input
                id="c-tags"
                placeholder="VIP, Recorrente"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-status">Status</Label>
              <select
                id="c-status"
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as "active" | "inactive" | "blocked",
                  })
                }
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#142B4F]"
              >
                <option value="active">Ativo</option>
                <option value="inactive">Inativo</option>
                <option value="blocked">Bloqueado</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="c-address">Endereço</Label>
            <Input
              id="c-address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="c-notes">Observações</Label>
            <textarea
              id="c-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#142B4F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            />
          </div>

          <div className="flex flex-wrap gap-4 rounded-xl bg-[#F5F7FA] p-3 text-xs text-[#142B4F]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.whatsappOptIn}
                onChange={(e) => setForm({ ...form, whatsappOptIn: e.target.checked })}
              />
              Aceita lembretes por WhatsApp
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.emailOptIn}
                onChange={(e) => setForm({ ...form, emailOptIn: e.target.checked })}
              />
              Aceita e-mails
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.lgpdConsent}
                onChange={(e) => setForm({ ...form, lgpdConsent: e.target.checked })}
              />
              Consentimento LGPD registrado
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Salvar alterações" : "Cadastrar cliente"}
            </Button>
          </div>
        </form>
      </Modal>

      <ImportClientsModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />
    </div>
  );
}

