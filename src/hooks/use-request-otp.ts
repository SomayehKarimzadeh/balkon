"use client";

import { useMutation } from "@tanstack/react-query";
import { requestOtp } from "@/services/auth.service";

export function useRequestOtp() {
  return useMutation({
    mutationKey: ["auth", "request-otp"],
    mutationFn: requestOtp,
    retry: false,
    // Fail offline rather than queueing an SMS for reconnect.
    networkMode: "always",
    gcTime: 0,
  });
}
