"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { loginWithPassword } from "@/services/auth.service";

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: loginWithPassword,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["auth"] });
      queryClient.setQueryData(["auth", "signed-in"], true);
    },
    retry: false,
    networkMode: "always",
    gcTime: 0,
  });
}
