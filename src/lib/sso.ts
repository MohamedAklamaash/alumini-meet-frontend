const base = (import.meta.env.VITE_KEYCLOAK_URL as string | undefined)?.replace(/\/$/, "");
const realm = import.meta.env.VITE_KEYCLOAK_REALM as string | undefined;
const clientId = (import.meta.env.VITE_KEYCLOAK_CLIENT_ID as string | undefined) ?? "alumni-web";
const idpHint = import.meta.env.VITE_KEYCLOAK_IDP_HINT as string | undefined;

export const ssoEnabled = Boolean(base && realm);

const STORAGE_KEY = "sso-pkce";
const redirectUri = () => `${window.location.origin}/auth/callback`;
const openIdUrl = (path: string) => `${base}/realms/${realm}/protocol/openid-connect/${path}`;

const b64url = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const randomString = () => b64url(crypto.getRandomValues(new Uint8Array(32)));

export async function startSsoLogin(provider: string | undefined = idpHint) {
  const verifier = randomString();
  const state = randomString();
  const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ verifier, state }));

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: "openid email profile",
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
  });
  if (provider) params.set("kc_idp_hint", provider);
  window.location.assign(`${openIdUrl("auth")}?${params}`);
}

export async function finishSsoLogin(code: string, state: string): Promise<string> {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
  if (!saved) throw new Error("Your sign-in session expired. Please try again.");

  const { verifier, state: expected } = JSON.parse(saved) as { verifier: string; state: string };
  if (state !== expected) throw new Error("Sign-in could not be verified. Please try again.");

  const response = await fetch(openIdUrl("token"), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      code,
      redirect_uri: redirectUri(),
      code_verifier: verifier,
    }),
  });
  if (!response.ok) throw new Error("The identity provider rejected the sign-in. Please try again.");
  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}
