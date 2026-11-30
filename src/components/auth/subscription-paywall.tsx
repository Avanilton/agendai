"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import type { PlanCatalogItem } from "@/db/plans-catalog";
import { authClient } from "@/lib/auth/auth-client";
import { selectOrganizationPlanAction } from "@/modules/organizations/actions";
import { formatCurrencyBRL, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SubscriptionPaywallProps {
  plans: PlanCatalogItem[];
  currentPlanSlug: string;
  organizationName: string;
  reason: "trial_expired" | "payment_required";
  trialEndsAtIso: string | null;
}

export function SubscriptionPaywall({
  plans,
  currentPlanSlug,
  organizationName,
  reason,
  trialEndsAtIso,
}: SubscriptionPaywallProps) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState(
    plans.some((p) => p.slug === currentPlanSlug)
      ? currentPlanSlug
      : plans[0]?.slug ?? "profissional"
  );
  const [updatingPlan, setUpdatingPlan] = useState(false);
  const [checking, setChecking] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const selectedPlan =
    plans.find((p) => p.slug === selectedSlug) ?? plans[0]!;

  async function handleSelectPlan(slug: string) {
    setSelectedSlug(slug);
    setUpdatingPlan(true);
    const res = await selectOrganizationPlanAction(slug);
    setUpdatingPlan(false);
    if (!res.success) {
      toast.error(res.error || "Não foi possível atualizar o plano.");
      return;
    }
    toast.success(`Plano ${res.data?.planName ?? slug} selecionado.`);
  }

  function handleCheckAccess() {
    setChecking(true);
    router.push("/app");
    router.refresh();
    window.setTimeout(() => setChecking(false), 1200);
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Não foi possível sair da conta.");
      setSigningOut(false);
    }
  }

  const expiredDateLabel = trialEndsAtIso
    ? new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Sao_Paulo",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(trialEndsAtIso))
    : null;

  return (
    <Card className="w-full max-w-3xl border-amber-200 shadow-xl">
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
            <Lock className="h-5 w-5" />
          </div>
          <Badge variant="destructive">Acesso bloqueado • Pagamento pendente</Badge>
        </div>
        <CardTitle className="text-2xl text-[#142B4F]">
          {reason === "trial_expired"
            ? "Seu período de teste de 14 dias encerrou"
            : "Realize o pagamento para liberar o acesso"}
        </CardTitle>
        <CardDescription>
          Empresa: <strong>{organizationName}</strong>.{" "}
          {expiredDateLabel
            ? `Seu período de teste terminou em ${expiredDateLabel} (15º dia). `
            : ""}
          Para voltar a acessar sua agenda, clientes e financeiro, conclua o pagamento do seu plano abaixo.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {plans.map((plan) => {
            const isSelected = plan.slug === selectedSlug;
            return (
              <button
                key={plan.slug}
                type="button"
                disabled={updatingPlan}
                onClick={() => handleSelectPlan(plan.slug)}
                className={cn(
                  "flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                  isSelected
                    ? "border-[#2563EB] bg-[#EAF2FF]/60 ring-2 ring-[#2563EB]/20"
                    : "border-slate-200 bg-white hover:border-slate-300"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-bold text-[#142B4F]">{plan.name}</span>
                  {isSelected ? (
                    <CheckCircle2 className="h-4 w-4 text-[#2563EB]" />
                  ) : plan.isPopular ? (
                    <Badge variant="solidOrange" className="text-[10px]">
                      Popular
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-1 text-sm font-extrabold text-[#2563EB]">
                  {formatCurrencyBRL(plan.priceCents)}
                  <span className="text-xs font-normal text-[#64748B]">
                    /mês
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  {plan.maxProfessionals === 1
                    ? "1 profissional"
                    : `Até ${plan.maxProfessionals} profissionais`}
                </p>
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          <Button
            size="lg"
            variant="accent"
            className="w-full"
            asChild
            disabled={updatingPlan}
          >
            <a
              href={selectedPlan.paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {updatingPlan ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              Realizar pagamento do Plano {selectedPlan.name} (
              {formatCurrencyBRL(selectedPlan.priceCents)}/mês)
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleCheckAccess}
              disabled={checking}
            >
              {checking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Já realizei o pagamento — Verificar acesso
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              <LogOut className="h-4 w-4" />
              Sair da conta
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

