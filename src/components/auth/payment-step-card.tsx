"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import type { PlanCatalogItem } from "@/db/plans-catalog";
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

interface PaymentStepCardProps {
  plans: PlanCatalogItem[];
  initialPlanSlug: string;
  organizationName: string;
  daysRemaining: number;
}

export function PaymentStepCard({
  plans,
  initialPlanSlug,
  organizationName,
  daysRemaining,
}: PaymentStepCardProps) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState(
    plans.some((p) => p.slug === initialPlanSlug)
      ? initialPlanSlug
      : plans[0]?.slug ?? "profissional"
  );
  const [updatingPlan, setUpdatingPlan] = useState(false);
  const [openedPayment, setOpenedPayment] = useState(false);

  const selectedPlan =
    plans.find((p) => p.slug === selectedSlug) ?? plans[0]!;

  async function handleSwitchPlan(slug: string) {
    setSelectedSlug(slug);
    setUpdatingPlan(true);
    const res = await selectOrganizationPlanAction(slug);
    setUpdatingPlan(false);
    if (!res.success) {
      toast.error(res.error || "Não foi possível alterar o plano.");
      return;
    }
    toast.success(`Plano alterado para ${res.data?.planName ?? slug}.`);
  }

  return (
    <Card className="w-full max-w-3xl shadow-lg">
      <CardHeader>
        <Badge className="w-fit">Passo 3 de 3 • Pagamento do Plano</Badge>
        <CardTitle className="mt-2 text-2xl">
          Conclua o pagamento para liberar seus 14 dias de teste
        </CardTitle>
        <CardDescription>
          Empresa: <strong>{organizationName}</strong>. Após realizar o pagamento do plano escolhido, você terá <strong>14 dias de teste</strong> completo. No 15º dia, o acesso ao sistema exige assinatura ativa.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Plan selector */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
            Confirme ou altere seu plano
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {plans.map((plan) => {
              const isSelected = plan.slug === selectedSlug;
              return (
                <button
                  key={plan.slug}
                  type="button"
                  disabled={updatingPlan}
                  onClick={() => handleSwitchPlan(plan.slug)}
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
        </div>

        {/* Selected plan details */}
        <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-base font-extrabold text-[#142B4F]">
                Plano {selectedPlan.name}
              </p>
              <p className="text-xs text-[#64748B]">
                {selectedPlan.description}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-[#142B4F]">
                {formatCurrencyBRL(selectedPlan.priceCents)}
                <span className="text-xs font-medium text-[#64748B]">/mês</span>
              </p>
              <Badge variant="orange" className="text-[10px]">
                {daysRemaining > 0
                  ? `${daysRemaining} dias de teste disponíveis`
                  : "14 dias de teste"}
              </Badge>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-1.5 pt-2 text-xs text-[#142B4F] sm:grid-cols-2">
            {selectedPlan.features.slice(0, 6).map((feat) => (
              <li key={feat} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Payment CTA */}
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
              onClick={() => setOpenedPayment(true)}
            >
              {updatingPlan ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              Ir para o pagamento — {formatCurrencyBRL(selectedPlan.priceCents)}/mês
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>

          <Button
            type="button"
            size="lg"
            variant={openedPayment ? "default" : "outline"}
            className="w-full"
            onClick={() => {
              router.push("/app");
              router.refresh();
            }}
          >
            <span>
              {openedPayment
                ? "Já realizei o pagamento — Acessar meu painel (14 dias de teste)"
                : "Acessar painel (período de teste de 14 dias)"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#64748B]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            Pagamento processado com segurança pelo Mercado Pago. No 15º dia, o acesso só continua mediante pagamento confirmado.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

