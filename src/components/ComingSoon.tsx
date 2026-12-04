import type { ReactNode } from "react";
import { PageIntro } from "@/components/PageIntro";

type ComingSoonProps = {
  kicker: string;
  title: string;
  lede?: ReactNode;
  children?: ReactNode;
};

export function ComingSoon({ kicker, title, lede, children }: ComingSoonProps) {
  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro kicker={kicker} title={title}>
        {lede}
      </PageIntro>
      {children ? <div className="room mt-10">{children}</div> : null}
    </main>
  );
}
