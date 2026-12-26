import { getJson, postJson } from "./api";
import { ApiError } from "./api-error";
import { readContextState, type ContextState } from "@/types/building-context";

function responseData(value: unknown): unknown {
  return value &&
    typeof value === "object" &&
    "success" in value &&
    value.success === true &&
    "data" in value
    ? value.data
    : undefined;
}

export async function getAvailableContexts(): Promise<ContextState> {
  const contexts = readContextState(responseData(await getJson("/api/contexts")));
  if (!contexts) throw new ApiError("فهرست ساختمان‌ها معتبر نیست.", 502);
  return contexts;
}

export async function selectBuildingContext(contextCode: string): Promise<ContextState> {
  const selected = readContextState(
    responseData(await postJson("/api/contexts/select", { contextCode })),
  );
  if (
    !selected ||
    (selected.selectedContext && selected.selectedContext.contextCode !== contextCode)
  )
    throw new ApiError("پاسخ انتخاب ساختمان معتبر نیست.", 502);
  return selected;
}
