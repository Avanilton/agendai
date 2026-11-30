import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AuthorizationError,
  getAuthenticatedSession,
  requireTenantContext,
} from "@/lib/tenant/context";
import { getOrganizationSubscriptionAccess } from "@/modules/organizations/service";
import { AppShell } from "@/components/layout/app-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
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

  const subAccess = await getOrganizationSubscriptionAccess(
    tenantCtx.organizationId
  );

  // Enforce hard paywall from day 15 onwards (trial expired or payment required)
  if (!subAccess.allowed && !tenantCtx.isPlatformAdmin) {
    redirect("/assinatura-expirada");
  }

  return (
    <AppShell
      user={{
        name: tenantCtx.userName,
        email: tenantCtx.userEmail,
        image: tenantCtx.userImage,
        theme: tenantCtx.userTheme,
        roleName: tenantCtx.roleName,
        organizationName: tenantCtx.organizationName,
        organizationSlug: tenantCtx.organizationSlug,
        permissions: Array.from(tenantCtx.permissions),
      }}
    >
      {subAccess.reason === "trial" && !tenantCtx.isPlatformAdmin && (
        <div className="mx-auto mb-4 flex max-w-6xl flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-[#FFF0E5]/80 px-4 py-2.5 text-xs text-[#142B4F]">
          <span>
            <strong>Período de teste ({subAccess.planName}):</strong>{" "}
            {subAccess.daysRemaining === 1
              ? "restam menos de 24 horas (último dia antes do bloqueio no 15º dia)."
              : `restam ${subAccess.daysRemaining} dias dos 14 dias de teste.`}
          </span>
          <Link
            href="/pagamento"
            className="font-bold text-[#C2410C] underline hover:text-[#142B4F]"
          >
            Realizar pagamento do plano →
          </Link>
        </div>
      )}
      {children}
    </AppShell>
  );
}

