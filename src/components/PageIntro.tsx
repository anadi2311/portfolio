import type { ReactNode } from "react";

type PageIntroProps = {
  kicker: string;
  title: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
};

/** Opening of every inner room: kicker, display title, lede, horizon. */
export function PageIntro({ kicker, title, children, aside }: PageIntroProps) {
  return (
    <header className="room pt-[clamp(3.5rem,11vh,7.5rem)]">
      <div className="flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-[44rem] flex-col">
          <p className="kicker">{kicker}</p>
          <h1 className="mt-5 font-display text-[clamp(3rem,7vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.02em] text-ink">
            {title}
          </h1>
          {children ? (
            <div className="mt-7 max-w-[38rem] text-[1.0625rem] leading-7 text-ink-2">
              {children}
            </div>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
      <div className="horizon mt-14 sm:mt-20" />
    </header>
  );
}
