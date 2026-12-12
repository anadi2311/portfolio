import Link from "next/link";
import { TRACKS } from "@/data/tracks";

export function Pathways({
  overlay = false,
  compact = false,
}: {
  overlay?: boolean;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <section
        id="paths"
        aria-labelledby="paths-title"
        className="room scroll-mt-16 pb-10 pt-2 sm:pb-12"
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-8">
          <div>
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-ink-3">
              Two ways in
            </p>
            <h2
              id="paths-title"
              className="mt-1 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] font-normal leading-[1.08] tracking-[-0.02em] text-ink"
            >
              Product craft for engineers.{" "}
              <span className="italic text-ink-2">Technical depth for PMs.</span>
            </h2>
          </div>
          <p className="max-w-[23rem] text-[0.8125rem] leading-5 text-ink-2">
            Both tracks teach against this live product. Start with either; both
            stay free while you learn.
          </p>
        </div>

        <div className="my-3.5 border-t border-rule" />

        <div className="grid gap-8 md:grid-cols-2 md:gap-0">
          {TRACKS.map((track, index) => (
            <article
              key={track.href}
              aria-labelledby={`track-${index}`}
              className={`flex flex-col border-rule ${
                index === 0
                  ? "md:pr-8 lg:pr-10"
                  : "border-t pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0 lg:pl-10"
              }`}
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-mono text-[0.6875rem] text-ink-3">0{index + 1}</p>
                <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-ink-3">
                  {track.price}
                </p>
              </div>

              <h3
                id={`track-${index}`}
                className="mt-1 font-display text-[clamp(1.25rem,1.9vw,1.55rem)] font-normal leading-tight tracking-[-0.015em] text-ink"
              >
                {track.name}
              </h3>

              <p className="mt-1 text-[0.8125rem] leading-5 text-ink-2">
                {track.audience}
              </p>

              <p className="mt-3 font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-ink-3">
                Includes
              </p>
              <ul className="mt-1.5 border-t border-rule">
                {track.includes.map((item) => (
                  <li
                    key={item}
                    className="border-b border-rule/75 py-1 text-[0.75rem] leading-[1.35] text-ink-2"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-3.5">
                <Link
                  href={track.href}
                  className="group inline-flex items-center gap-2 border border-ink/25 px-3.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {track.cta}
                  <span
                    aria-hidden
                    className="transition-transform group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id="paths"
      aria-labelledby="paths-title"
      className={
        overlay
          ? "room flex h-full flex-col justify-start overflow-y-auto pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-[5.75rem] lg:pt-14"
          : "room scroll-mt-6 pb-28 pt-16 sm:pb-36 sm:pt-24"
      }
    >
      <div
        className={
          overlay
            ? "my-auto rounded-[2px] border border-[#cfc9b8]/22 px-4 py-5 shadow-[0_-16px_48px_rgb(3_8_14/0.45)] backdrop-blur-2xl backdrop-saturate-150 sm:px-7 sm:py-6"
            : undefined
        }
        style={overlay ? { backgroundColor: "rgb(8 18 32 / 0.92)" } : undefined}
      >
        <div className={overlay ? "max-w-[46rem]" : "grid gap-8 lg:grid-cols-12 lg:items-end"}>
          <div className={overlay ? undefined : "lg:col-span-8"}>
            <p className="kicker">Two ways in</p>
            <h2
              id="paths-title"
              className={`font-display font-normal leading-[1] tracking-[-0.02em] text-ink ${
                overlay
                  ? "mt-3 text-[clamp(1.8rem,3.6vw,3.25rem)]"
                  : "mt-5 text-[clamp(2.4rem,5vw,4.25rem)]"
              }`}
            >
              Product craft for engineers.
              <br />
              <span className="italic text-ink-2">Technical depth for PMs.</span>
            </h2>
          </div>
          <div
            className={
              overlay
                ? "mt-4 max-w-[28rem] space-y-2 text-[1.0625rem] leading-7 text-ink-2"
                : "max-w-[28rem] text-[1.0625rem] leading-7 text-ink-2 lg:col-span-4 lg:justify-self-end"
            }
          >
            <p>
              Both tracks teach against this live product. Start with either;
              both stay free while you learn.
            </p>
          </div>
        </div>

        <div
          className={`border-t border-rule ${overlay ? "mt-5 sm:mt-7" : "mt-14 sm:mt-20"}`}
        />

        <div className="grid lg:grid-cols-2">
          {TRACKS.map((track, index) => (
            <article
              key={track.href}
              aria-labelledby={`track-${index}`}
              className={`flex flex-col border-rule ${
                overlay ? "pt-5 lg:pb-2 lg:pt-6" : "pt-12 lg:pb-4 lg:pt-14"
              } ${
                index === 0
                  ? "lg:pr-14"
                  : overlay
                    ? "mt-8 border-t lg:mt-0 lg:border-l lg:border-t-0 lg:pl-14"
                    : "mt-16 border-t lg:mt-0 lg:border-l lg:border-t-0 lg:pl-14"
              }`}
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-mono text-xs text-ink-3">0{index + 1}</p>
                <p className="kicker !text-lamp-ink">{track.price}</p>
              </div>

              <h3
                id={`track-${index}`}
                className={`font-display font-normal leading-none tracking-[-0.015em] text-ink ${
                  overlay
                    ? "mt-3 text-[clamp(1.45rem,2.4vw,2.15rem)]"
                    : "mt-6 text-[clamp(2.1rem,3.6vw,3rem)]"
                }`}
              >
                {track.name}
              </h3>

              <p className={overlay ? "kicker mt-4" : "kicker mt-9"}>Who it&apos;s for</p>
              <p className="mt-3 max-w-[30rem] text-[1.0625rem] leading-7 text-ink">
                {track.audience}
              </p>

              <p className={overlay ? "kicker mt-4" : "kicker mt-9"}>Includes</p>
              <ul className="mt-3 border-t border-rule">
                {track.includes.map((item) => (
                  <li
                    key={item}
                    className={`border-b border-rule text-ink-2 ${
                      overlay
                        ? "py-1.5 text-[0.8125rem] leading-5"
                        : "py-3 text-[0.9375rem] leading-6"
                    }`}
                  >
                    {item}
                  </li>
                ))}
              </ul>

              <div className={overlay ? "mt-5" : "mt-10"}>
                <Link href={track.href} className="btn-line text-ink">
                  {track.cta}
                  <span aria-hidden className="arrow">
                    →
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
