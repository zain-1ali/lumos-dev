/**
 * Production-safe auth logging.
 *
 * - `AUTH_DEBUG=1` (or `true`) — verbose middleware traces + JWT sign-in / update lines.
 * - Denials (401 / redirect to login) always emit one `[lumos:auth]` line in production so
 *   you can see blocked access without enabling full debug. Set `AUTH_SILENCE_DENIALS=1`
 *   to turn those off (e.g. if bots flood logs).
 *
 * Never logs secrets or raw cookies.
 */

function envTruthy(v: string | undefined): boolean {
  if (!v) return false;
  const s = v.trim().toLowerCase();
  return s === "1" || s === "true" || s === "yes";
}

/** Verbose middleware + callback logs (set in production on the host when investigating). */
export function isAuthDebug(): boolean {
  return envTruthy(process.env.AUTH_DEBUG);
}

function authLogLine(scope: string, data: Record<string, unknown>): void {
  const payload = {
    ts: new Date().toISOString(),
    scope,
    ...data,
  };
  console.log(`[lumos:auth] ${JSON.stringify(payload)}`);
}

export function authLogDebug(scope: string, data: Record<string, unknown>): void {
  if (!isAuthDebug()) return;
  authLogLine(scope, data);
}

/** Blocked protected API or page (logged by default; disable with AUTH_SILENCE_DENIALS=1). */
export function authLogDenial(scope: string, data: Record<string, unknown>): void {
  if (envTruthy(process.env.AUTH_SILENCE_DENIALS)) return;
  authLogLine(scope, data);
}

/** Low-volume events (e.g. new JWT after sign-in). Disable with AUTH_SILENCE_INFO=1. */
export function authLogInfo(scope: string, data: Record<string, unknown>): void {
  if (envTruthy(process.env.AUTH_SILENCE_INFO)) return;
  authLogLine(scope, data);
}
