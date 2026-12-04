"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { PASSWORD_HINT } from "@/lib/auth/password";
import { FieldLabel } from "./AuthUI";

/** Same two rules as validatePassword on the server. Display only: the server still decides. */
const RULES = [
  { key: "length", label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { key: "special", label: "One special character, like ! @ # $ %", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

/**
 * A milled password field with a show/hide key. With `rules`, two LEDs under the
 * field light as each password rule is met.
 */
export function PasswordField({
  id,
  name,
  label,
  hint,
  autoComplete,
  required = false,
  minLength,
  rules = false,
  invalid = false,
}: {
  id: string;
  name: string;
  label: ReactNode;
  hint?: ReactNode;
  autoComplete: string;
  required?: boolean;
  minLength?: number;
  rules?: boolean;
  invalid?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const rulesId = useId();
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");

  // React resets uncontrolled fields after a form action; mirror that here, and hide the
  // password again before it is sent so password managers see a password field.
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const onReset = () => {
      setValue("");
      setVisible(false);
    };
    const onSubmit = () => setVisible(false);
    form.addEventListener("reset", onReset);
    form.addEventListener("submit", onSubmit);
    return () => {
      form.removeEventListener("reset", onReset);
      form.removeEventListener("submit", onSubmit);
    };
  }, []);

  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint}>
        {label}
      </FieldLabel>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          aria-describedby={rules ? rulesId : undefined}
          spellCheck={false}
          onChange={(e) => setValue(e.target.value)}
          className="auth-field h-11 w-full pl-3.5 pr-[4.25rem] text-[0.9375rem]"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-[0.3125rem] right-[0.3125rem] rounded-[0.4rem] px-2.5 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-ink-3 transition-colors hover:bg-ink/[0.06] hover:text-ink"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {rules ? (
        <div id={rulesId} className="mt-2.5">
          <span className="sr-only">{PASSWORD_HINT}</span>
          <ul aria-hidden className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:gap-x-5">
            {RULES.map((rule) => {
              const met = rule.test(value);
              return (
                <li
                  key={rule.key}
                  className={`flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.01em] transition-colors duration-300 ${
                    met ? "text-ink-2" : "text-ink-3"
                  }`}
                >
                  <span className={`led !size-[6px] transition-[background-color,box-shadow] duration-300 ${met ? "is-ok" : ""}`} />
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
