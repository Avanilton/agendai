import { redirect } from "next/navigation";
import Link from "next/link";
import { AgendaiLogo } from "@/components/brand/agendai-logo";
import { SubscriptionPaywall } from "@/components/auth/subscription-paywall";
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

export default async function ExpiredSubscriptionPage() {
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

  const [plans, access] = await Promise.all([
    getActivePlans(),
    getOrganizationSubscriptionAccess(tenantCtx.organizationId),
  ]);

  if (access.allowed || tenantCtx.isPlatformAdmin) {
    redirect("/app");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 py-10">
      <Link href="/" className="mb-8">
        <AgendaiLogo size="lg" />
      </Link>
      <SubscriptionPaywall
        plans={plans}
        currentPlanSlug={access.planSlug}
        organizationName={tenantCtx.organizationName}
        reason={
          access.reason === "trial_expired"
            ? "trial_expired"
            : "payment_required"
        }
        trialEndsAtIso={access.trialEndsAtIso}
      />
    </div>
  );
}

