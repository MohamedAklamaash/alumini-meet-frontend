import { toast } from "sonner";

type ApiFailure = { response?: { status: number; data?: { message?: string | string[] } } };

export function toastApiError(error: unknown, overrides: Record<string, string> = {}) {
  const res = (error as ApiFailure).response;
  if (!res) {
    toast.error("Network error. Please check your connection.");
    return;
  }
  const { status, data } = res;
  const message = data?.message;
  if (Array.isArray(message)) {
    message.forEach((m) => toast.error(m));
    return;
  }
  if (message && overrides[message]) {
    toast.error(overrides[message]);
    return;
  }
  if (status >= 500) {
    toast.error("Server error. Please try again later.");
    return;
  }
  toast.error(message || "Something went wrong.");
}
