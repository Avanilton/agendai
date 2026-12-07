import { and, asc, desc, eq, isNull, ne } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import { DEFAULT_PLANS_CATALOG, type PlanCatalogItem } from "@/db/plans-catalog";
import {
  memberships,
  organizations,
  permissions,
  plans,
  rolePermissions,
  roles,
  sessions,
  subscriptions,
  userConsents,
} from "@/db/schema";
import {
  DEFAULT_ROLE_TEMPLATES,
  PERMISSION_CATALOG,
} from "@/lib/permissions/catalog";
import { logAudit } from "@/lib/security/audit";
import type {
  OnboardingOrganizationInput,
  UpdateOrganizationInput,
} from "./schemas";

export async function getActivePlans(): Promise<PlanCatalogItem[]> {
  if (!hasDatabaseUrl()) {
    return DEFAULT_PLANS_CATALOG;
  }

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(plans)
      .where(eq(plans.isActive, true))
      .orderBy(asc(plans.sortOrder));

    if (rows.length === 0) {
      return DEFAULT_PLANS_CATALOG;
    }

    const paymentUrlBySlug = new Map(
      DEFAULT_PLANS_CATALOG.map((p) => [p.slug, p.paymentUrl])
    );

    return rows.map((row) => ({
      slug: row.slug as PlanCatalogItem["slug"],
      name: row.name,
      description: row.description,
      priceCents: row.priceCents,
      referencePriceCents: row.referencePriceCents,
      maxProfessionals: row.maxProfessionals,
      storageLimitMb: row.storageLimitMb,
      isPopular: row.isPopular,
      badgeText: row.badgeText,
      sortOrder: row.sortOrder,
      paymentUrl:
        paymentUrlBySlug.get(row.slug as PlanCatalogItem["slug"]) ??
        `/cadastro?plano=${row.slug}`,
      features: row.features,
      limits: row.limits,
    }));
  } catch {
    return DEFAULT_PLANS_CATALOG;
  }
}

export async function createOrganizationForUser(params: {
  userId: string;
  sessionId: string;
  input: OnboardingOrganizationInput;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const db = getDb();
  const { userId, sessionId, input, ipAddress, userAgent } = params;

  const [existingSlug] = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(eq(organizations.slug, input.slug))
    .limit(1);

  if (existingSlug) {
    throw new Error("Este endereço de agendamento já está em uso. Escolha outro.");
  }

  // Ensure permissions catalog exists in DB
  for (const perm of PERMISSION_CATALOG) {
    await db
      .insert(permissions)
      .values(perm)
      .onConflictDoNothing({ target: permissions.code });
  }

  const allPermissions = await db.select().from(permissions);
  const permByCode = new Map(allPermissions.map((p) => [p.code, p.id]));

  // Ensure selected plan exists in DB
  let [selectedPlan] = await db
    .select()
    .from(plans)
    .where(eq(plans.slug, input.planSlug))
    .limit(1);

  if (!selectedPlan) {
    const catalogPlan =
      DEFAULT_PLANS_CATALOG.find((p) => p.slug === input.planSlug) ??
      DEFAULT_PLANS_CATALOG[0]!;
    const [insertedPlan] = await db
      .insert(plans)
      .values({
        slug: catalogPlan.slug,
        name: catalogPlan.name,
        description: catalogPlan.description,
        priceCents: catalogPlan.priceCents,
        referencePriceCents: catalogPlan.referencePriceCents,
        maxProfessionals: catalogPlan.maxProfessionals,
        storageLimitMb: catalogPlan.storageLimitMb,
        isPopular: catalogPlan.isPopular,
        badgeText: catalogPlan.badgeText,
        features: catalogPlan.features,
        limits: catalogPlan.limits,
        sortOrder: catalogPlan.sortOrder,
        isActive: true,
      })
      .returning();
    selectedPlan = insertedPlan!;
  }

  const [org] = await db
    .insert(organizations)
    .values({
      name: input.name,
      slug: input.slug,
      segment: input.segment,
      phone: input.phone || null,
      timezone: input.timezone,
      status: "trial",
      onboardingCompletedAt: new Date(),
    })
    .returning();

  if (!org) {
    throw new Error("Não foi possível criar a organização.");
  }

  // Provision default RBAC roles for this tenant
  let ownerRoleId: string | null = null;
  for (const template of DEFAULT_ROLE_TEMPLATES) {
    const [createdRole] = await db
      .insert(roles)
      .values({
        organizationId: org.id,
        slug: template.slug,
        name: template.name,
        description: template.description,
        isSystem: true,
      })
      .returning();

    if (!createdRole) continue;
    if (template.slug === "owner") {
      ownerRoleId = createdRole.id;
    }

    const permInserts = template.permissions
      .map((code) => permByCode.get(code))
      .filter((id): id is string => Boolean(id))
      .map((permissionId) => ({
        roleId: createdRole.id,
        permissionId,
      }));

    if (permInserts.length > 0) {
      await db.insert(rolePermissions).values(permInserts).onConflictDoNothing();
    }
  }

  if (!ownerRoleId) {
    throw new Error("Falha ao provisionar perfil de Proprietário.");
  }

  await db.insert(memberships).values({
    organizationId: org.id,
    userId,
    roleId: ownerRoleId,
    status: "active",
  });

  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);

  await db.insert(subscriptions).values({
    organizationId: org.id,
    planId: selectedPlan.id,
    status: "trial",
    trialEndsAt,
    currentPeriodStart: new Date(),
    currentPeriodEnd: trialEndsAt,
  });

  await db
    .update(sessions)
    .set({ activeOrganizationId: org.id, updatedAt: new Date() })
    .where(eq(sessions.id, sessionId));

  await logAudit({
    organizationId: org.id,
    actorUserId: userId,
    action: "organization.created",
    resourceType: "organization",
    resourceId: org.id,
    metadata: {
      segment: org.segment,
      planSlug: selectedPlan.slug,
      timezone: org.timezone,
    },
    ipAddress,
    userAgent,
  });

  return org;
}

export async function recordUserConsents(params: {
  userId: string;
  organizationId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  if (!hasDatabaseUrl()) return;
  const db = getDb();

  const types = [
    "terms_of_use",
    "privacy_policy",
    "lgpd_data_processing",
  ] as const;

  await db.insert(userConsents).values(
    types.map((consentType) => ({
      userId: params.userId,
      organizationId: params.organizationId ?? null,
      consentType,
      version: "2.0",
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
    }))
  );
}

export async function getOrganizationById(organizationId: string) {
  const db = getDb();
  const [org] = await db
    .select()
    .from(organizations)
    .where(and(eq(organizations.id, organizationId), isNull(organizations.deletedAt)))
    .limit(1);
  return org ?? null;
}

export async function updateOrganization(params: {
  organizationId: string;
  actorUserId: string;
  input: UpdateOrganizationInput;
}) {
  const db = getDb();
  const { organizationId, actorUserId, input } = params;

  const [conflict] = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(
      and(eq(organizations.slug, input.slug), ne(organizations.id, organizationId))
    )
    .limit(1);

  if (conflict) {
    throw new Error("Este endereço de agendamento já está em uso por outra empresa.");
  }

  const [updated] = await db
    .update(organizations)
    .set({
      name: input.name,
      slug: input.slug,
      segment: input.segment,
      document: input.document || null,
      phone: input.phone || null,
      email: input.email ? input.email.toLowerCase() : null,
      address: input.address || null,
      timezone: input.timezone,
      updatedAt: new Date(),
    })
    .where(eq(organizations.id, organizationId))
    .returning();

  await logAudit({
    organizationId,
    actorUserId,
    action: "organization.updated",
    resourceType: "organization",
    resourceId: organizationId,
    metadata: { segment: input.segment, timezone: input.timezone },
  });

  return updated!;
}

export interface OrganizationSubscriptionAccess {
  allowed: boolean;
  reason: "active" | "trial" | "trial_expired" | "payment_required";
  status: "trial" | "active" | "past_due" | "cancelled" | "suspended";
  planSlug: string;
  planName: string;
  priceCents: number;
  paymentUrl: string;
  trialEndsAtIso: string | null;
  daysRemaining: number;
}

const TRIAL_DURATION_DAYS = 14;

/**
 * Checks whether an organization can access the dashboard.
 * During the 14-day trial (days 1..14), access is allowed.
 * Starting on day 15 (now > trialEndsAt), access is blocked until subscription is active.
 */
export async function getOrganizationSubscriptionAccess(
  organizationId: string
): Promise<OrganizationSubscriptionAccess> {
  const db = getDb();
  const [row] = await db
    .select({
      subId: subscriptions.id,
      status: subscriptions.status,
      trialEndsAt: subscriptions.trialEndsAt,
      currentPeriodEnd: subscriptions.currentPeriodEnd,
      createdAt: subscriptions.createdAt,
      orgStatus: organizations.status,
      planSlug: plans.slug,
      planName: plans.name,
      priceCents: plans.priceCents,
    })
    .from(subscriptions)
    .innerJoin(organizations, eq(subscriptions.organizationId, organizations.id))
    .innerJoin(plans, eq(subscriptions.planId, plans.id))
    .where(eq(subscriptions.organizationId, organizationId))
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);

  const fallbackPlan = DEFAULT_PLANS_CATALOG[2]!; // profissional

  if (!row) {
    return {
      allowed: false,
      reason: "payment_required",
      status: "past_due",
      planSlug: fallbackPlan.slug,
      planName: fallbackPlan.name,
      priceCents: fallbackPlan.priceCents,
      paymentUrl: fallbackPlan.paymentUrl,
      trialEndsAtIso: null,
      daysRemaining: 0,
    };
  }

  const catalogMatch =
    DEFAULT_PLANS_CATALOG.find((p) => p.slug === row.planSlug) ?? fallbackPlan;

  const nowMs = Date.now();

  if (row.status === "active" || row.orgStatus === "active") {
    const periodExpired =
      row.status === "active" &&
      row.currentPeriodEnd !== null &&
      row.currentPeriodEnd.getTime() < nowMs;
    if (!periodExpired) {
      return {
        allowed: true,
        reason: "active",
        status: "active",
        planSlug: row.planSlug,
        planName: row.planName,
        priceCents: row.priceCents,
        paymentUrl: catalogMatch.paymentUrl,
        trialEndsAtIso: row.trialEndsAt ? row.trialEndsAt.toISOString() : null,
        daysRemaining: 0,
      };
    }

    return {
      allowed: false,
      reason: "payment_required",
      status: "past_due",
      planSlug: row.planSlug,
      planName: row.planName,
      priceCents: row.priceCents,
      paymentUrl: catalogMatch.paymentUrl,
      trialEndsAtIso: row.trialEndsAt ? row.trialEndsAt.toISOString() : null,
      daysRemaining: 0,
    };
  }

  if (row.status === "trial") {
    const effectiveTrialEnd =
      row.trialEndsAt ??
      new Date(row.createdAt.getTime() + TRIAL_DURATION_DAYS * 24 * 60 * 60_000);
    const diffMs = effectiveTrialEnd.getTime() - nowMs;

    if (diffMs > 0) {
      const daysRemaining = Math.max(1, Math.ceil(diffMs / (24 * 60 * 60_000)));
      return {
        allowed: true,
        reason: "trial",
        status: "trial",
        planSlug: row.planSlug,
        planName: row.planName,
        priceCents: row.priceCents,
        paymentUrl: catalogMatch.paymentUrl,
        trialEndsAtIso: effectiveTrialEnd.toISOString(),
        daysRemaining,
      };
    }

    return {
      allowed: false,
      reason: "trial_expired",
      status: "trial",
      planSlug: row.planSlug,
      planName: row.planName,
      priceCents: row.priceCents,
      paymentUrl: catalogMatch.paymentUrl,
      trialEndsAtIso: effectiveTrialEnd.toISOString(),
      daysRemaining: 0,
    };
  }

  return {
    allowed: false,
    reason: "payment_required",
    status: row.status,
    planSlug: row.planSlug,
    planName: row.planName,
    priceCents: row.priceCents,
    paymentUrl: catalogMatch.paymentUrl,
    trialEndsAtIso: row.trialEndsAt ? row.trialEndsAt.toISOString() : null,
    daysRemaining: 0,
  };
}

export async function updateOrganizationSelectedPlan(params: {
  organizationId: string;
  actorUserId: string;
  planSlug: string;
}) {
  const db = getDb();
  const { organizationId, actorUserId, planSlug } = params;

  let [selectedPlan] = await db
    .select()
    .from(plans)
    .where(eq(plans.slug, planSlug))
    .limit(1);

  if (!selectedPlan) {
    const catalogPlan =
      DEFAULT_PLANS_CATALOG.find((p) => p.slug === planSlug) ??
      DEFAULT_PLANS_CATALOG[0]!;
    const [inserted] = await db
      .insert(plans)
      .values({
        slug: catalogPlan.slug,
        name: catalogPlan.name,
        description: catalogPlan.description,
        priceCents: catalogPlan.priceCents,
        referencePriceCents: catalogPlan.referencePriceCents,
        maxProfessionals: catalogPlan.maxProfessionals,
        storageLimitMb: catalogPlan.storageLimitMb,
        isPopular: catalogPlan.isPopular,
        badgeText: catalogPlan.badgeText,
        features: catalogPlan.features,
        limits: catalogPlan.limits,
        sortOrder: catalogPlan.sortOrder,
        isActive: true,
      })
      .returning();
    selectedPlan = inserted!;
  }

  const [existingSub] = await db
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(eq(subscriptions.organizationId, organizationId))
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);

  if (existingSub) {
    await db
      .update(subscriptions)
      .set({ planId: selectedPlan.id, updatedAt: new Date() })
      .where(eq(subscriptions.id, existingSub.id));
  } else {
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + TRIAL_DURATION_DAYS);
    await db.insert(subscriptions).values({
      organizationId,
      planId: selectedPlan.id,
      status: "trial",
      trialEndsAt,
      currentPeriodStart: new Date(),
      currentPeriodEnd: trialEndsAt,
    });
  }

  const catalogMatch =
    DEFAULT_PLANS_CATALOG.find((p) => p.slug === selectedPlan.slug) ??
    DEFAULT_PLANS_CATALOG[0]!;

  await logAudit({
    organizationId,
    actorUserId,
    action: "subscription.plan_selected",
    resourceType: "subscription",
    resourceId: existingSub?.id ?? organizationId,
    metadata: { planSlug: selectedPlan.slug },
  });

  return {
    planSlug: selectedPlan.slug,
    planName: selectedPlan.name,
    paymentUrl: catalogMatch.paymentUrl,
  };
}

