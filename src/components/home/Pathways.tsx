import Link from "next/link";
import { TRACKS } from "@/data/tracks";

export function Pathways({ overlay = false }: { overlay?: boolean }) {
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
