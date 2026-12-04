/** Auth provider feature flags. Unset or any value other than "true" means off. */

export function authGoogleEnabled(): boolean {
  return process.env.AUTH_GOOGLE_ENABLED?.trim().toLowerCase() === "true";
}

export function authGoogleConfigured(): boolean {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim(),
  );
}

/** Live Google button: flag on and OAuth client env present. */
export function authGoogleLive(): boolean {
  return authGoogleEnabled() && authGoogleConfigured();
}
