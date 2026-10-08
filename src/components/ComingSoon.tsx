import type { ReactNode } from "react";
import { PageIntro } from "@/components/PageIntro";

type ComingSoonProps = {
  kicker: string;
  title: string;
  lede: ReactNode;
  children?: ReactNode;
};

export function ComingSoon({ kicker, title, lede, children }: ComingSoonProps) {
  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro kicker={kicker} title={title}>
        {lede}
      </PageIntro>
      <div className="room pt-12 sm:pt-16">
        <p className="font-display text-[clamp(1.75rem,3vw,2.4rem)] italic leading-tight text-ink-2">
          Coming soon.
        </p>
        {children}
      </div>
    </main>
  );
}
