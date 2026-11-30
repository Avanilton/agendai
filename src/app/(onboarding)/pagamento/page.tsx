import { redirect } from "next/navigation";
import Link from "next/link";
import { AgendaiLogo } from "@/components/brand/agendai-logo";
import { PaymentStepCard } from "@/components/auth/payment-step-card";
import {
  getActivePlans,
  getOrganizationSubscriptionAccess,
} from "@/modules/organizations/service";
import {
  AuthorizationError,
  getAuthenticatedSession,
  requireTenantContext,
} from "@/lib/tenant/context";

export const dynamic = "force-dynamic";

export default async function PaymentStepPage({
  searchParams,
}: {
  searchParams: Promise<{ plano?: string }>;
}) {
  const sessionData = await getAuthenticatedSession();
  if (!sessionData?.user) {
    redirect("/login");
  }

  let tenantCtx;
  try {
    tenantCtx = await requireTenantContext();
  } catch (error) {
    if (error instanceof AuthorizationError && error.statusCode === 401) {
      redirect("/login");
    }
    redirect("/onboarding");
  }

  const [params, plans, access] = await Promise.all([
    searchParams,
    getActivePlans(),
    getOrganizationSubscriptionAccess(tenantCtx.organizationId),
  ]);

  if (access.reason === "active") {
    redirect("/app");
  }

  if (!access.allowed && !tenantCtx.isPlatformAdmin) {
    redirect("/assinatura-expirada");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 py-10">
      <Link href="/" className="mb-8">
        <AgendaiLogo size="lg" />
      </Link>
      <PaymentStepCard
        plans={plans}
        initialPlanSlug={params.plano || access.planSlug}
        organizationName={tenantCtx.organizationName}
        daysRemaining={access.daysRemaining}
      />
    </div>
  );
}

