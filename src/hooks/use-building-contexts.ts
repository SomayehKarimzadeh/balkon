"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { getAvailableContexts, selectBuildingContext } from "@/services/contexts.service";
import type { ContextState } from "@/types/building-context";

export function useBuildingContexts(initialData?: ContextState) {
  return useQuery({
    queryKey: ["auth", "contexts"],
    queryFn: getAvailableContexts,
    retry: false,
    gcTime: 0,
    initialData,
    staleTime: initialData ? Infinity : 0,
    refetchOnWindowFocus: false,
    networkMode: "always",
  });
}

export function useSelectBuildingContext() {
  return useMutation({
    mutationFn: selectBuildingContext,
    retry: false,
    networkMode: "always",
    gcTime: 0,
  });
}
