"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "@/services/auth.service";
import { routes } from "@/config/routes";

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    retry: false,
    networkMode: "always",
    gcTime: 0,
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      // Discard the previous account's client state and Next.js router cache.
      window.location.replace(`${routes.login}?mode=live`);
    },
  });
}
