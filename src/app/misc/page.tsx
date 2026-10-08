import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { misc } from "@/data/about";

export const metadata: Metadata = {
  title: "Misc — Anadi Pandharkar",
  description: "Music and other odds from Anadi Pandharkar. Coming soon.",
};

export default function MiscPage() {
  return (
    <ComingSoon
      kicker="Off the syllabus"
      title="Misc"
      lede="Music and other odds land here as they ship."
    >
      <div className="mt-14 max-w-[40rem]">
        <p className="kicker">From the archive</p>
        <ul className="mt-3 border-t border-rule">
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
    </ComingSoon>
  );
}
