import { userErrorText } from "@/lib/user-error-message";
import { buildingStatuses } from "./filter-options";
export function BuildingStatus({ status, label }: { status: string | null; label: string | null }) {
  const text = userErrorText(label) ?? buildingStatuses.find((item) => item[0] === status)?.[1];
  if (!text) return null;
  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-sm font-semibold ${status === "active" ? "bg-success-soft text-success" : status === "suspended" ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning"}`}
    >
      {text}
    </span>
  );
}
