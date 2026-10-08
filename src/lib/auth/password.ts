/** Shared password rules for register + change-password. */

const SPECIAL = /[^A-Za-z0-9]/;

export const PASSWORD_HINT =
  "At least 8 characters, including one special character (for example ! @ # $ %).";

export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (!SPECIAL.test(password)) {
    return "Password needs at least one special character (for example ! @ # $ %).";
  }
  return null;
}
