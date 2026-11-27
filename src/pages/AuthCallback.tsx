import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ApiEndpoints } from "@/apis/apis.enum";
import type { SignInResponse } from "@/apis/apis.interface";
import { localStorageService } from "@/services/localStorage.service";
import { finishSsoLogin } from "@/lib/sso";
import { homeFor, roleFromToken } from "@/lib/session";
import AuthShell from "@/components/shared/AuthShell";

export default function AuthCallback() {
  const navigate = useNavigate();
  const started = useRef(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    if (!code || !state) {
      setError(params.get("error_description") ?? "The sign-in was cancelled.");
      return;
    }

    finishSsoLogin(code, state)
      .then((token) => axios.post<SignInResponse>(ApiEndpoints.SSO_EXCHANGE, { token }))
      .then(({ data }) => {
        localStorageService.setItem("access_token", data.access_token);
        navigate(homeFor(roleFromToken(data.access_token), data.isProfileCompleted), { replace: true });
      })
      .catch((e: unknown) => {
        const message = axios.isAxiosError(e) ? (e.response?.data as { message?: string } | undefined)?.message : (e as Error).message;
        setError(message ?? "We could not complete the sign-in.");
      });
  }, [navigate]);

  return (
    <AuthShell eyebrow="Single sign-on" title={error ? "Sign-in failed" : "Signing you in"} subtitle={error ? undefined : "One moment while we confirm your account."}>
      {error ? (
        <div role="alert" className="space-y-5">
          <p className="rounded-2xl border border-destructive/30 bg-white p-5 text-destructive">{error}</p>
          <Link to="/signin" className="inline-flex h-12 items-center rounded-full bg-brand px-7 font-semibold text-ink">Back to sign in</Link>
        </div>
      ) : (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border" aria-busy="true">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-brand" />
        </div>
      )}
    </AuthShell>
  );
}
