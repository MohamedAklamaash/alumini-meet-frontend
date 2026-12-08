import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import type { UseMutationResult } from "@tanstack/react-query";
import { useApi } from "@/apis/useApi";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import type { SignupRequest, SignupResponse } from "@/apis/apis.interface";
import { localStorageService } from "@/services/localStorage.service";
import { toastApiError } from "@/lib/apiError";
import AuthShell from "@/components/shared/AuthShell";
import { Field } from "@/components/shared/Field";
import SsoButton from "@/components/shared/SsoButton";
import { Button } from "@/components/ui/button";

const schema = z
  .object({
    name: z.string().trim().min(1, "Enter your name"),
    email: z.string().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[a-z]/, "Add a lowercase letter")
      .regex(/[A-Z]/, "Add an uppercase letter")
      .regex(/[0-9]/, "Add a number")
      .regex(/[^A-Za-z0-9]/, "Add a special character"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });

type Form = z.infer<typeof schema>;
type Errors = Partial<Record<keyof Form, string>>;

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState<Form>({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Errors>({});

  const mutation = useApi<SignupResponse, SignupRequest>(HttpMethod.POST, false, "signup", {
    url: ApiEndpoints.SIGNUP,
  }) as UseMutationResult<SignupResponse, Error, SignupRequest, unknown>;

  const set = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    const { name, email, password } = parsed.data;
    mutation.mutate(
      { name, email, password },
      {
        onSuccess: (data) => {
          toast.success(data.message);
          localStorageService.setItem("email", email);
          navigate("/verify-otp");
        },
        onError: (error) => toastApiError(error, { "User already exists": "This email is already registered. Try signing in." }),
      },
    );
  };

  return (
    <AuthShell
      eyebrow="Register"
      title="Create your account"
      subtitle="We will email you a code to confirm your address."
      footer={<>Already registered? <Link to="/signin" className="font-semibold text-brand-deep hover:underline">Sign in</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-3.5 sm:space-y-5">
        <Field label="Full name" autoComplete="name" placeholder="Your name" value={form.name} onChange={set("name")} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors.email} />
        <Field label="Password" type="password" autoComplete="new-password" placeholder="Create a password" value={form.password} onChange={set("password")}
          error={errors.password} hint="8+ characters with upper and lower case, a number and a symbol." />
        <Field label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat your password" value={form.confirmPassword}
          onChange={set("confirmPassword")} error={errors.confirmPassword} />
        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Creating account..." : "Create account"}
        </Button>
      </form>
      <SsoButton />
    </AuthShell>
  );
}
