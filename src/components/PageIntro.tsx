import type { ReactNode } from "react";

type PageIntroProps = {
  kicker: string;
  title: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
};

/** Opening of every inner room: kicker, display title, optional lede. */
export function PageIntro({ kicker, title, children, aside }: PageIntroProps) {
  return (
    <header className="room pt-[clamp(2.75rem,8vh,5.5rem)]">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-[40rem] flex-col">
          <p className="kicker">{kicker}</p>
          <h1 className="mt-4 font-display text-[clamp(2.75rem,6vw,4.75rem)] font-normal leading-[0.95] tracking-[-0.02em] text-ink">
            {title}
          </h1>
          {children ? (
            <div className="mt-5 max-w-[34rem] text-[1rem] leading-7 text-ink-2">
              {children}
            </div>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </header>
  );
}
