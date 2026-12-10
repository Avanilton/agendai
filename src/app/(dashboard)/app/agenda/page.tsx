import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/tenant/context";
import { hasPermission } from "@/lib/permissions/evaluator";
import {
  listAppointmentsInRange,
  listOpenFutureAppointments,
  listScheduleBlocks,
} from "@/modules/agenda/service";
import { listClients } from "@/modules/clients/service";
import { listProfessionals } from "@/modules/professionals/service";
import { listServices } from "@/modules/services/service";
import { listProducts } from "@/modules/products/service";
import { listActiveClientSubscriptionsMap } from "@/modules/subscriptions/service";
import { AgendaManager } from "@/components/agenda/agenda-manager";

export const dynamic = "force-dynamic";

function getTodayBrazilDateKey(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export default async function AgendaPage() {
  let ctx;
  try {
    ctx = await requirePermission("appointments:read");
  } catch {
    redirect("/app");
  }

  const todayDateKey = getTodayBrazilDateKey();
  const now = new Date();
  const rangeStart = new Date(now.getTime() - 180 * 24 * 60 * 60_000);
  const rangeEnd = new Date(now.getTime() + 400 * 24 * 60 * 60_000);

  const canReadAllAgenda =
    hasPermission(ctx.permissions, "appointments:read_all") ||
    ctx.roleSlug === "owner" ||
    ctx.roleSlug === "admin";

  const [profRows, clientRows, serviceRows, productRows, clientSubscriptionsMap] =
    await Promise.all([
      listProfessionals(ctx.organizationId),
      listClients(ctx.organizationId, { status: "active" }),
      listServices(ctx.organizationId),
      listProducts(ctx.organizationId),
      listActiveClientSubscriptionsMap(ctx.organizationId),
    ]);

  const activeProfessionals = profRows.filter((p) => p.status === "active");
  const ownProfessional = activeProfessionals.find(
    (p) => p.userId === ctx.userId
  );

  // Strict server-side isolation: employees without appointments:read_all only see their own agenda
  const restrictedProfessionalId = canReadAllAgenda
    ? undefined
    : ownProfessional?.id;
  const hasNoLinkedProfessional = !canReadAllAgenda && !ownProfessional;

  const [appts, openFutureAppts, blocks] = hasNoLinkedProfessional
    ? [[], [], []]
    : await Promise.all([
        listAppointmentsInRange({
          organizationId: ctx.organizationId,
          rangeStart,
          rangeEnd,
          professionalId: restrictedProfessionalId,
        }),
        listOpenFutureAppointments(
          ctx.organizationId,
          restrictedProfessionalId
        ),
        listScheduleBlocks(ctx.organizationId),
      ]);

  const visibleBlocks = canReadAllAgenda
    ? blocks
    : blocks.filter(
        (b) => !b.professionalId || b.professionalId === ownProfessional?.id
      );

  const visibleProfessionals = canReadAllAgenda
    ? activeProfessionals
    : ownProfessional
      ? [ownProfessional]
      : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4F]">Agenda</h1>
        <p className="text-sm text-[#64748B]">
          {canReadAllAgenda
            ? "Visualize por dia, semana, mês ou lista com detecção automática de conflitos."
            : "Visualizando exclusivamente a sua agenda individual."}
        </p>
      </div>

      <AgendaManager
        initialDate={todayDateKey}
        initialAppointments={appts}
        openFutureAppointments={openFutureAppts}
        clientSubscriptions={clientSubscriptionsMap}
        organizationName={ctx.organizationName}
        scheduleBlocks={visibleBlocks.map((b) => ({
          id: b.id,
          professionalId: b.professionalId,
          professionalName: b.professionalName,
          type: b.type,
          title: b.title,
          startsAtIso: b.startsAt.toISOString(),
          endsAtIso: b.endsAt.toISOString(),
        }))}
        clients={clientRows.map((c) => ({ id: c.id, name: c.name }))}
        professionals={visibleProfessionals.map((p) => ({
          id: p.id,
          name: p.name,
          color: p.color,
        }))}
        services={serviceRows
          .filter((s) => s.status === "active")
          .map((s) => ({
            id: s.id,
            name: s.name,
            priceCents: s.priceCents,
            durationMinutes: s.durationMinutes,
            bufferMinutes: s.bufferMinutes,
          }))}
        products={productRows
          .filter((p) => p.status === "active")
          .map((p) => ({
            id: p.id,
            name: p.name,
            priceCents: p.priceCents,
          }))}
        canWrite={hasPermission(ctx.permissions, "appointments:write")}
        canDelete={hasPermission(ctx.permissions, "appointments:delete")}
        canOverbook={hasPermission(ctx.permissions, "appointments:overbook")}
        canWriteClients={hasPermission(ctx.permissions, "clients:write")}
      />
    </div>
  );
}

