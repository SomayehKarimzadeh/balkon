import { CircleAlert } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";

export function AdminFormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger-soft p-3 text-sm leading-7 text-danger"
    >
      <CircleAlert size={19} className="mt-1 shrink-0" aria-hidden="true" />
      <p>{userErrorMessage(message)}</p>
    </div>
  );
}
