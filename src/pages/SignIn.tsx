import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import type { UseMutationResult } from "@tanstack/react-query";
import { useApi } from "@/apis/useApi";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import type { SignInRequest, SignInResponse } from "@/apis/apis.interface";
import { localStorageService } from "@/services/localStorage.service";
import { toastApiError } from "@/lib/apiError";
import { homeFor, roleFromToken } from "@/lib/session";
import AuthShell from "@/components/shared/AuthShell";
import { Field } from "@/components/shared/Field";
import SsoButton from "@/components/shared/SsoButton";
import { Button } from "@/components/ui/button";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

type Errors = Partial<Record<keyof SignInRequest, string>>;

export default function SignIn() {
  const navigate = useNavigate();
  const [form, setForm] = useState<SignInRequest>({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (localStorageService.getItem<string>("access_token")) navigate(homeFor(roleFromToken()), { replace: true });
  }, [navigate]);

  const mutation = useApi<SignInResponse, SignInRequest>(HttpMethod.POST, false, "signin", {
    url: ApiEndpoints.SIGNIN,
  }) as UseMutationResult<SignInResponse, Error, SignInRequest, unknown>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    mutation.mutate(form, {
      onSuccess: (data) => {
        localStorageService.setItem("access_token", data.access_token);
        toast.success("Welcome back");
        navigate(homeFor(roleFromToken(data.access_token), data.isProfileCompleted), { replace: true });
      },
      onError: (error) => {
        if ((error as { response?: { data?: { message?: string } } }).response?.data?.message === "User is not OTP verified") {
          localStorageService.setItem("email", form.email);
          navigate("/verify-otp");
          return;
        }
        toastApiError(error);
      },
    });
  };

  return (
    <AuthShell
      eyebrow="Sign in"
      title="Welcome back"
      subtitle="Sign in to manage your registration."
      footer={<>New here? <Link to="/signup" className="font-semibold text-brand-deep hover:underline">Create an account</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-3.5 sm:space-y-5">
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Your password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
        <div className="-mt-1 text-right sm:-mt-2">
          <Link to="/forgot-password" className="text-sm font-semibold text-brand-deep hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      <SsoButton />
    </AuthShell>
  );
}
