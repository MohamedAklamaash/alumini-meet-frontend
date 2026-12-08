import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import type { UseMutationResult } from "@tanstack/react-query";
import { useApi } from "@/apis/useApi";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import { localStorageService } from "@/services/localStorage.service";
import { toastApiError } from "@/lib/apiError";
import AuthShell from "@/components/shared/AuthShell";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";

const schema = z.object({
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
  newPassword: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[a-z]/, "Add a lowercase letter")
    .regex(/[A-Z]/, "Add an uppercase letter")
    .regex(/[0-9]/, "Add a number")
    .regex(/[^A-Za-z0-9]/, "Add a special character"),
});

type Payload = { email: string; otp: string; newPassword: string };

export default function ResetPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [form, setForm] = useState({ otp: "", newPassword: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});

  useEffect(() => {
    const stored = localStorageService.getItem<string>("email");
    if (!stored) navigate("/forgot-password", { replace: true });
    else setEmail(stored);
  }, [navigate]);

  const mutation = useApi<{ message: string }, Payload>(HttpMethod.POST, false, "reset-password", {
    url: ApiEndpoints.RESET_PASSWORD,
  }) as UseMutationResult<{ message: string }, Error, Payload, unknown>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    mutation.mutate({ email, ...parsed.data }, {
      onSuccess: () => {
        localStorageService.removeItem("email");
        toast.success("Password updated. Please sign in.");
        navigate("/signin");
      },
      onError: (err) => toastApiError(err, { "Invalid OTP": "That code is not right or has expired. Request a new one." }),
    });
  };

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Choose a new password"
      subtitle={email ? `Enter the code we sent to ${email}.` : undefined}
      footer={<>No code? <Link to="/forgot-password" className="font-semibold text-brand-deep hover:underline">Send another</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-3.5 sm:space-y-5">
        <Field label="Verification code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={form.otp}
          onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, "") })} error={errors.otp} className="text-center font-mono text-2xl tracking-[0.5em]" />
        <Field label="New password" type="password" autoComplete="new-password" placeholder="Create a password" value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })} error={errors.newPassword} hint="8+ characters with upper and lower case, a number and a symbol." />
        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Updating..." : "Update password"}
        </Button>
      </form>
    </AuthShell>
  );
}
