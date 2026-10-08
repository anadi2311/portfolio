import { LessonFigure } from "./LessonFigure";

const W = 1882;
const H = 716;

/** Live /login page (password always on; magic/OAuth env-gated). */
export function AuthLoginPageFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/login-page.png"
      alt="Sign-in page showing magic link and email-password sections"
      caption="Live /login. Password always works. Magic link and OAuth buttons appear only when env keys are set."
      width={W}
      height={H}
    />
  );
}

/** Specimen register form filled for Jordan Spec. */
export function AuthRegisterFilledFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/register-filled.png"
      alt="Create account form filled with Jordan Spec specimen credentials"
      caption="Specimen register: Jordan Spec · jordan.spec@example.com · ShoreCanvas-Spec-2026!"
      width={W}
      height={H}
    />
  );
}

/** Account page after password register. */
export function AuthAccountAfterPasswordFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/account-after-password.png"
      alt="Account page signed in as jordan.spec@example.com with role user"
      caption="After Create account: redirect to /account as jordan.spec@example.com, role user."
      width={W}
      height={H}
    />
  );
}

/** Application → Cookies panel for authjs.session-token. */
export function AuthCookiePanelFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/cookie-panel.png"
      alt="DevTools-style cookie panel for authjs.session-token HttpOnly SameSite Lax"
      caption="Application → Cookies. authjs.session-token is HttpOnly and SameSite=Lax. document.cookie stays empty."
      width={W}
      height={H}
    />
  );
}

/** Decrypted JWE claims for the specimen session. */
export function AuthJwtClaimsFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/jwt-claims-panel.png"
      alt="Encrypted JWE header and decrypted JWT payload for Jordan Spec"
      caption="Wire format is JWE (encrypted). Payload shown after decrypt with AUTH_SECRET for teaching."
      width={W}
      height={H}
    />
  );
}

/** GET /api/auth/session JSON for the specimen user. */
export function AuthSessionApiFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/session-api-panel.png"
      alt="GET /api/auth/session returning Jordan Spec user JSON"
      caption="GET /api/auth/session returns safe fields. sessionVersion stays inside the encrypted cookie."
      width={W}
      height={H}
    />
  );
}

/** Network sequence: csrf → credentials → cookie → highlight 201/401. */
export function AuthNetworkFlowFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/network-flow-panel.png"
      alt="Network sequence from CSRF through credentials callback to highlight 201 and 401"
      caption="Password path Network tab: CSRF → credentials callback → session cookie → highlight 201 with cookie, 401 without."
      width={W}
      height={H}
    />
  );
}

/** Side-by-side method diffs ending in the same cookie. */
export function AuthMethodDiffsFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/method-diffs-panel.png"
      alt="Password, magic link, and Google OAuth request paths converging on the same session cookie"
      caption="Three entry proofs. One ending: Set-Cookie authjs.session-token."
      width={W}
      height={H}
    />
  );
}

/** Magic-link park page. */
export function AuthCheckEmailFigure() {
  return (
    <LessonFigure
      src="/learn/diagrams/auth/check-email.png"
      alt="Check your email page after requesting a magic link"
      caption="Magic link parks on /login/check-email until the inbox link is clicked."
      width={W}
      height={H}
    />
  );
}
