"use client";

import { useMutation } from "@tanstack/react-query";
import { resendEmployeeInvitationAction } from "@/pos/actions/resend-employee-invitation";

export function useResendEmployeeInvitation() {
  return useMutation({
    mutationFn: async (input: { employeeId?: string; email?: string; lang: string }) => {
      const { error } = await resendEmployeeInvitationAction(input);
      if (error) throw error;
      return true;
    },
  });
}
