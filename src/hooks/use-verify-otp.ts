"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { verifyOtp } from "@/services/auth.service";

export function useVerifyOtp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["auth", "verify-otp"],
    mutationFn: verifyOtp,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["auth"] });
      queryClient.setQueryData(["auth", "signed-in"], true);
    },
    retry: false,
    networkMode: "always",
    gcTime: 0,
  });
}
