import { RequestError } from "./api";

const cooldownKey = "thragg.lastSignIn";
let pending: Promise<void> | undefined;
let leaving = false;

// A service can reject a valid identity. Only the protected session endpoint
// can tell us whether to clear the proxy cookie and start SSO.
export function handleAuthError(error: unknown, onExpired: (signIn: string) => void) {
  if (!(error instanceof RequestError) || error.status !== 401 || leaving) return;
  pending ??= checkSession(onExpired).finally(() => {
    pending = undefined;
  });
}

async function checkSession(onExpired: (signIn: string) => void) {
  let response: Response;
  try {
    response = await fetch("/api/session", {
      cache: "no-store",
      headers: { Accept: "application/json" },
      redirect: "manual",
    });
  } catch {
    return;
  }
  if (response.status !== 401) return;

  leaving = true;
  const { pathname, search, hash } = window.location;
  const returnTo = /^\/(?![\/\\])/.test(pathname) ? pathname + search + hash : "/";
  const signIn = "/oauth2/sign_out?rd=" + encodeURIComponent(returnTo);
  onExpired(signIn);

  // Keep a way back in if the provider is misconfigured or storage is blocked.
  try {
    const now = Date.now();
    if (now - Number(sessionStorage.getItem(cooldownKey)) < 30_000) return;
    sessionStorage.setItem(cooldownKey, String(now));
  } catch {
    return;
  }
  window.location.replace(signIn);
}
