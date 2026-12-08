import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { UseMutationResult } from "@tanstack/react-query";
import { useApi } from "@/apis/useApi";
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum";
import type { VerifyOtpRequest, VerifyOtpResponse } from "@/apis/apis.interface";
import { localStorageService } from "@/services/localStorage.service";
import { toastApiError } from "@/lib/apiError";
import AuthShell from "@/components/shared/AuthShell";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";

const OTP_LENGTH = 6;

export default function VerifyOtp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string>();

  useEffect(() => {
    const stored = localStorageService.getItem<string>("email");
    if (!stored) {
      toast.error("Start by creating an account.");
      navigate("/signup", { replace: true });
      return;
    }
    setEmail(stored);
  }, [navigate]);

  const mutation = useApi<VerifyOtpResponse, VerifyOtpRequest>(HttpMethod.PUT, false, "verify-otp", {
    url: ApiEndpoints.VERIFY_OTP,
  }) as UseMutationResult<VerifyOtpResponse, Error, VerifyOtpRequest, unknown>;

  const resend = useApi<{ message: string }, { email: string }>(HttpMethod.POST, false, "resend-otp", {
    url: ApiEndpoints.RESEND_OTP,
  }) as UseMutationResult<{ message: string }, Error, { email: string }, unknown>;

  const sendAgain = () =>
    resend.mutate({ email }, {
      onSuccess: () => toast.success("A new code is on its way."),
      onError: (err) => toastApiError(err),
    });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH}-digit code`);
      return;
    }
    setError(undefined);
    mutation.mutate(
      { email, otp },
      {
        onSuccess: () => {
          localStorageService.removeItem("email");
          toast.success("Email verified. Please sign in.");
          navigate("/signin");
        },
        onError: (err) => toastApiError(err, { "Invalid OTP": "That code is not right. Check the email and try again." }),
      },
    );
  };

  return (
    <AuthShell
      eyebrow="Verify"
      title="Check your inbox"
      subtitle={email ? `We sent a ${OTP_LENGTH}-digit code to ${email}.` : undefined}
      footer={
        <>
          No code?{" "}
          <button type="button" onClick={sendAgain} disabled={resend.isPending} className="font-semibold text-brand-deep hover:underline disabled:opacity-50">
            Send a new one
          </button>
          {" "}or <Link to="/signup" className="font-semibold text-brand-deep hover:underline">start again</Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-3.5 sm:space-y-5">
        <Field
          label="Verification code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          placeholder="000000"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          error={error}
          className="text-center font-mono text-2xl tracking-[0.6em]"
        />
        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Verifying..." : "Verify and continue"}
        </Button>
      </form>
    </AuthShell>
  );
}
