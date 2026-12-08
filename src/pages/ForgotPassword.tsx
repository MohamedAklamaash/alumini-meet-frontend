import { useState } from "react";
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

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();

  const mutation = useApi<{ message: string }, { email: string }>(HttpMethod.POST, false, "forgot-password", {
    url: ApiEndpoints.FORGOT_PASSWORD,
  }) as UseMutationResult<{ message: string }, Error, { email: string }, unknown>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!z.string().email().safeParse(email).success) {
      setError("Enter a valid email address");
      return;
    }
    setError(undefined);
    mutation.mutate({ email }, {
      onSuccess: () => {
        localStorageService.setItem("email", email);
        toast.success("If that account exists, a code is on its way.");
        navigate("/reset-password");
      },
      onError: (err) => toastApiError(err),
    });
  };

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a 6-digit code."
      footer={<Link to="/signin" className="font-semibold text-brand-deep hover:underline">Back to sign in</Link>}
    >
      <form onSubmit={submit} noValidate className="space-y-3.5 sm:space-y-5">
        <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Sending..." : "Send code"}
        </Button>
      </form>
    </AuthShell>
  );
}
