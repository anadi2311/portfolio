import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { misc } from "@/data/about";

export const metadata: Metadata = {
  title: "Misc — Anadi Pandharkar",
  description: "Music and other work from Anadi Pandharkar.",
};

export default function MiscPage() {
  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro kicker="Archive" title="Misc" />

      <div className="room">
        <ul className="mt-10 max-w-[40rem] border-t border-rule">
          {misc.map((item) => (
            <li key={item.href} className="border-b border-rule">
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-baseline justify-between gap-6 py-4"
              >
                <span className="text-ink transition-colors group-hover:text-lamp-ink">
                  {item.label}
                </span>
                {item.note ? (
                  <span className="text-right text-sm text-ink-3">{item.note}</span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
