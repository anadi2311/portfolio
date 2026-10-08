import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageIntro } from "@/components/PageIntro";
import {
  aboutIntro,
  aboutLinks,
  education,
  misc,
  roles,
} from "@/data/about";

export const metadata: Metadata = {
  title: "About — Anadi Pandharkar",
  description:
    "Work experience, education, and writing from Anadi Pandharkar — product leader teaching PM and tech on a live product.",
};

function Ledger({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-8 border-b border-rule py-14 last:border-b-0 sm:py-20 lg:grid-cols-12 lg:gap-14"
    >
      <h2
        id={id}
        className="font-display text-[clamp(1.9rem,3vw,2.5rem)] font-normal leading-none text-ink lg:col-span-3"
      >
        {title}
      </h2>
      <div className="lg:col-span-9">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 flex flex-col gap-2.5 text-[0.9375rem] leading-7 text-ink-2">
      {items.map((bullet) => (
        <li key={bullet.slice(0, 48)} className="flex gap-3">
          <span aria-hidden className="mt-[0.85rem] h-px w-3 shrink-0 bg-ink-3" />
          <span>{bullet}</span>
        </li>
      ))}
    </ul>
  );
}

function Entry({
  when,
  where,
  children,
}: {
  when: string;
  where?: string;
  children: ReactNode;
}) {
  return (
    <li className="grid gap-2 sm:grid-cols-[11rem_1fr] sm:gap-8">
      <div className="font-mono text-xs leading-6 text-ink-3 sm:pt-1">
        <p>{when}</p>
        {where ? <p>{where}</p> : null}
      </div>
      <div>{children}</div>
    </li>
  );
}

export default function AboutPage() {
  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro
        kicker="Who built this"
        title="Anadi Pandharkar"
        aside={
          <Image
            src="/about/author.png"
            alt="Portrait of Anadi Pandharkar"
            width={400}
            height={400}
            priority
            className="size-28 rounded-full object-cover ring-1 ring-rule sm:size-36"
          />
        }
      >
        <p>{aboutIntro}</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a
            href={aboutLinks.linkedin}
            className="text-link text-ink"
            rel="noopener noreferrer"
            target="_blank"
          >
            LinkedIn
          </a>
          <a
            href={aboutLinks.github}
            className="text-link text-ink"
            rel="noopener noreferrer"
            target="_blank"
          >
            GitHub
          </a>
          <a href={aboutLinks.email} className="text-link text-ink">
            Email
          </a>
        </div>
      </PageIntro>

      <div className="room">
        <Ledger id="experience" title="Work experience">
          <ol className="flex flex-col gap-12">
            {roles.map((role) => (
              <Entry
                key={`${role.org}-${role.title}-${role.start}`}
                when={`${role.start} – ${role.end}`}
                where={role.location}
              >
                <h3 className="text-lg font-medium leading-7 tracking-[-0.01em] text-ink">
                  {role.title}
                  <span className="font-normal text-ink-3"> · </span>
                  {role.orgHref ? (
                    <a
                      href={role.orgHref}
                      className="text-link font-normal text-ink-2"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {role.org}
                    </a>
                  ) : (
                    <span className="font-normal text-ink-2">{role.org}</span>
                  )}
                </h3>
                <Bullets items={role.bullets} />
              </Entry>
            ))}
          </ol>
        </Ledger>

        <Ledger id="education" title="Education">
          <ol className="flex flex-col gap-12">
            {education.map((school) => (
              <Entry key={school.degree} when={`${school.start} – ${school.end}`}>
                <h3 className="text-lg font-medium leading-7 tracking-[-0.01em] text-ink">
                  {school.degree}
                </h3>
                <p className="text-[0.9375rem] text-ink-2">{school.school}</p>
                <Bullets items={school.bullets} />
              </Entry>
            ))}
          </ol>
        </Ledger>

        <Ledger id="misc" title="Misc">
          <p className="text-[0.9375rem] leading-7 text-ink-2">
            Music, blog posts, and articles live here as they ship.
          </p>
          <ul className="mt-5 border-t border-rule">
            {misc.map((item) => (
              <li key={item.href} className="border-b border-rule">
                <a
                  href={item.href}
                  className="group flex items-baseline justify-between gap-6 py-4"
                  rel="noopener noreferrer"
                  target="_blank"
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
        </Ledger>

        <p className="pt-4 text-[0.9375rem] text-ink-2">
          Prefer lessons?{" "}
          <Link href="/learn/product/how-pm-begins" className="text-link text-ink">
            Start with how PM begins
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
