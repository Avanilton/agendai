"use client";

import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatCurrencyBRL } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AppointmentConfirmationCardProps {
  token: string;
  appointment: {
    organizationName: string;
    clientName: string;
    professionalName: string;
    startsAtIso: string;
    durationMinutes: number;
    totalPriceCents: number;
    services: string[];
    clientConfirmationStatus: "pending" | "confirmed" | "declined";
    clientDeclineReason: string | null;
  };
}

function formatDateTimeBR(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);
  const time = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
  return { date: date.charAt(0).toUpperCase() + date.slice(1), time };
}

export function AppointmentConfirmationCard({
  token,
  appointment,
}: AppointmentConfirmationCardProps) {
  const [status, setStatus] = useState<"pending" | "confirmed" | "declined">(
    appointment.clientConfirmationStatus
  );
  const [reason, setReason] = useState(appointment.clientDeclineReason ?? "");
  const [showDeclineBox, setShowDeclineBox] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { date, time } = formatDateTimeBR(appointment.startsAtIso);

  async function submitDecision(decision: "confirmed" | "declined") {
    setSubmitting(true);
    try {
      const res = await fetch("/api/confirmar-agendamento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          decision,
          reason: decision === "declined" ? reason : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Não foi possível enviar sua resposta.");
        setSubmitting(false);
        return;
      }

      setStatus(decision);
      setShowDeclineBox(false);
      toast.success(
        decision === "confirmed"
          ? "Presença confirmada! Obrigado."
          : "Aviso enviado! O profissional foi notificado de que você não poderá nesta data."
      );
    } catch {
      toast.error("Erro de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-lg shadow-xl">
      <CardHeader className="space-y-1">
        <Badge className="w-fit">{appointment.organizationName}</Badge>
        <CardTitle className="mt-2 text-xl text-[#142B4F]">
          Confirmação de Agendamento
        </CardTitle>
        <CardDescription>
          Olá, <strong>{appointment.clientName}</strong>! Confira os detalhes do seu horário abaixo.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Appointment Details */}
        <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4 space-y-2.5 text-sm text-[#142B4F]">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span className="font-bold">{date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span>
              <strong>{time}</strong> ({appointment.durationMinutes} min)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[#2563EB] shrink-0" />
            <span>
              Profissional: <strong>{appointment.professionalName}</strong>
            </span>
          </div>
          <div className="border-t border-slate-200 pt-2 text-xs text-[#64748B]">
            <p>
              <strong>Serviços:</strong>{" "}
              {appointment.services.join(", ") || "Atendimento"}
            </p>
            <p className="mt-1 font-bold text-[#2563EB]">
              Valor: {formatCurrencyBRL(appointment.totalPriceCents)}
            </p>
          </div>
        </div>

        {/* Status feedback */}
        {status === "confirmed" && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
            <div>
              <p className="font-bold">Presença confirmada!</p>
              <p className="text-xs text-emerald-800">
                Seu horário está confirmado. Te aguardamos em {appointment.organizationName}.
              </p>
            </div>
          </div>
        )}

        {status === "declined" && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <XCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
            <div>
              <p className="font-bold">Você informou que não quer esta data agendada</p>
              <p className="text-xs text-red-800">
                O aviso já foi sinalizado na agenda do profissional para que possam combinar um novo horário se desejar.
              </p>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="space-y-2.5">
          {status !== "confirmed" && (
            <Button
              size="lg"
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              disabled={submitting}
              onClick={() => submitDecision("confirmed")}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Confirmar minha presença
            </Button>
          )}

          {!showDeclineBox ? (
            status !== "declined" && (
              <Button
                size="lg"
                variant="outline"
                className="w-full border-red-200 text-red-700 hover:bg-red-50"
                disabled={submitting}
                onClick={() => setShowDeclineBox(true)}
              >
                <XCircle className="h-4 w-4" />
                Não poderei comparecer / Desmarcar data
              </Button>
            )
          ) : (
            <div className="space-y-2.5 rounded-xl border border-red-200 bg-red-50/50 p-3.5">
              <p className="text-xs font-bold text-red-800">
                Deseja informar um motivo ou sugestão de outro dia? (opcional)
              </p>
              <Input
                placeholder="Ex.: Surgiu um imprevisto, podemos remarcar para sexta?"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowDeclineBox(false)}
                >
                  Voltar
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                  disabled={submitting}
                  onClick={() => submitDecision("declined")}
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirmar desmarcação
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

