"use client";

import { useQuery } from "@tanstack/react-query";
import { getCurrentProfile } from "@/services/profile.service";

export function useProfile() {
  return useQuery({
    queryKey: ["auth", "profile"],
    queryFn: getCurrentProfile,
    retry: false,
    networkMode: "always",
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
  });
}
