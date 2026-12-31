"use client";
import { useQuery } from "@tanstack/react-query";
import { getCurrentBuilding } from "@/services/building.service";

export function useCurrentBuilding(contextCode: string, enabled = true) {
  return useQuery({
    queryKey: ["building", "current", contextCode],
    queryFn: ({ signal }) => getCurrentBuilding(contextCode, signal),
    enabled: enabled && Boolean(contextCode),
    retry: false,
    gcTime: 0,
    staleTime: 0,
  });
}
