export type BuildingContext = {
  contextId: string;
  contextCode: string;
  mode: string;
  buildingId: string | null;
  unitId: string | null;
  displayName: string;
  relationTypes: string[];
  staffRoles: string[];
};

export type PanelMenu = {
  key: string;
  titleFa: string;
  order: number;
  enabled: boolean;
  route: string | null;
  icon: string;
  children: PanelMenu[];
};
export type SelectedContext = {
  permissions?: string[] | Record<string, boolean>;
  navigation?: PanelMenu[];
  subscription?: {
    planCode: string | null;
    status: string;
    expiresAt: string | null;
    limits: Record<string, unknown>;
  };
  features?: Record<string, Record<string, unknown> & { enabled: boolean; plan: string | null }>;
  person: { id: string; displayName: string; avatar: string | null } | null;
  selectedContext: BuildingContext;
};

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function readBuildingContext(value: unknown): BuildingContext | null {
  const data = record(value);
  if (
    !data ||
    typeof data.contextCode !== "string" ||
    !data.contextCode.trim() ||
    (data.mode !== "MANAGEMENT" && data.mode !== "RESIDENT") ||
    typeof data.displayName !== "string"
  )
    return null;
  const strings = (value: unknown) =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  return {
    contextId: typeof data.contextId === "string" ? data.contextId : data.contextCode,
    contextCode: data.contextCode,
    mode: data.mode,
    buildingId: typeof data.buildingId === "string" ? data.buildingId : null,
    unitId: typeof data.unitId === "string" ? data.unitId : null,
    displayName: data.displayName,
    relationTypes: strings(data.relationTypes),
    staffRoles: strings(data.staffRoles),
  };
}

export function readContexts(value: unknown): BuildingContext[] | null {
  const data = record(value);
  // The list may be the response data itself or the contexts property of data.
  const list = Array.isArray(value) ? value : (data?.availableContexts ?? data?.contexts);
  if (!Array.isArray(list)) return null;
  const contexts = list.map(readBuildingContext);
  if (contexts.some((context) => context === null)) return null;
  return contexts.filter((context): context is BuildingContext => context !== null);
}

export type ContextState = Omit<SelectedContext, "selectedContext"> & {
  selectedContext: BuildingContext | null;
  availableContexts: BuildingContext[];
};

function readMenu(items: unknown[]): PanelMenu[] {
  return items.flatMap((value) => {
    const item = record(value);
    if (!item || typeof item.key !== "string") return [];
    return [
      {
        key: item.key,
        titleFa: typeof item.titleFa === "string" ? item.titleFa.trim() : "",
        order: typeof item.order === "number" ? item.order : 100,
        enabled: item.enabled === undefined || item.enabled === true,
        route: typeof item.route === "string" ? item.route : null,
        icon: typeof item.icon === "string" ? item.icon : "",
        children: Array.isArray(item.children) ? readMenu(item.children) : [],
      },
    ];
  });
}

function details(data: Record<string, unknown>) {
  const person = record(data.person);
  const sub = record(data.subscription);
  const navigation = Array.isArray(data.navigation) ? readMenu(data.navigation) : undefined;
  const features = Object.fromEntries(
    Object.entries(record(data?.features) ?? {}).map(([key, value]) => {
      const flag = record(value);
      return [
        key,
        {
          ...flag,
          enabled: flag?.enabled === true,
          plan: typeof flag?.plan === "string" ? flag.plan : null,
        },
      ];
    }),
  );

  return {
    permissions: Array.isArray(data.permissions)
      ? data.permissions.filter((value): value is string => typeof value === "string")
      : record(data.permissions)
        ? (Object.fromEntries(
            Object.entries(record(data.permissions)!).filter(
              ([, value]) => typeof value === "boolean",
            ),
          ) as Record<string, boolean>)
        : undefined,
    navigation,
    features,
    subscription:
      sub && typeof sub.status === "string"
        ? {
            status: sub.status,
            limits: record(sub.limits) ?? {},
            planCode: typeof sub.planCode === "string" ? sub.planCode : null,
            expiresAt: typeof sub.expiresAt === "string" ? sub.expiresAt : null,
          }
        : undefined,
    person:
      person && typeof person.id === "string" && typeof person.displayName === "string"
        ? {
            id: person.id,
            displayName: person.displayName,
            avatar: typeof person.avatar === "string" ? person.avatar : null,
          }
        : null,
  };
}

export function readContextState(value: unknown): ContextState | null {
  const availableContexts = readContexts(value);
  if (!availableContexts) return null;
  const data = record(value) ?? {};
  const saved = readBuildingContext(data.selectedContext);
  const valid =
    saved &&
    availableContexts.some(
      (item) =>
        item.contextCode === saved.contextCode &&
        item.mode === saved.mode &&
        item.buildingId === saved.buildingId &&
        item.unitId === saved.unitId,
    );
  return { ...details(data), availableContexts, selectedContext: valid ? saved : null };
}

export function roleLabel(context: BuildingContext) {
  if (context.mode === "MANAGEMENT") {
    const roles = context.staffRoles.map((role) => role.toLowerCase());
    if (roles.includes("building_manager")) return "مدیر ساختمان";
    if (roles.includes("staff")) return "کارکنان ساختمان";
    return "مدیریت ساختمان";
  }
  const types = context.relationTypes.map((role) => role.toLowerCase());
  const labels = [
    types.includes("owner") ? "مالک" : "",
    types.includes("tenant") ? "مستأجر" : "",
  ].filter(Boolean);
  return labels.join(" و ") || "ساکن ساختمان";
}
