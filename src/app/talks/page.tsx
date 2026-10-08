import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { VideoFacade } from "@/components/VideoFacade";
import { talks } from "@/data/talks";

export const metadata: Metadata = {
  title: "Talks — Anadi Pandharkar",
  description: "Talks and recorded sessions from Anadi Pandharkar.",
};

function formatStart(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function formatUploaded(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function TalksPage() {
  if (talks.length === 0) {
    return (
      <main className="flex flex-1 flex-col pb-24">
        <PageIntro kicker="Recorded sessions" title="Talks">
          Coming soon.
        </PageIntro>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col pb-24 sm:pb-32">
      <PageIntro kicker="Recorded sessions" title="Talks">
        Two recorded sessions: pulling blockchain data through Covalent’s API,
        and a later talk on decentralizing Ethereum consensus.
      </PageIntro>

      <ol className="room">
        {talks.map((talk, index) => {
          const start = talk.startSeconds ? `&t=${talk.startSeconds}s` : "";
          return (
            <li
              key={talk.youtubeId}
              className="grid gap-8 border-b border-rule py-14 last:border-b-0 sm:py-20 lg:grid-cols-12 lg:gap-14"
            >
              <div className="flex flex-col lg:col-span-5">
                <p className="font-mono text-xs text-ink-3">
                  No. {String(index + 1).padStart(2, "0")}
                  <span aria-hidden className="mx-2 text-ink-3/50">
                    ·
                  </span>
                  Uploaded {formatUploaded(talk.uploaded)}
                </p>
                <h2 className="mt-5 font-display text-[clamp(2rem,3.4vw,2.9rem)] font-normal leading-[1.02] tracking-[-0.015em] text-ink">
                  {talk.title}
                </h2>
                {talk.note ? (
                  <p className="mt-6 max-w-[34rem] text-[0.975rem] leading-7 text-ink-2">
                    {talk.note}
                  </p>
                ) : null}
                <a
                  href={`https://www.youtube.com/watch?v=${talk.youtubeId}${start}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link mt-6 w-fit text-sm text-ink-2"
                >
                  Watch on YouTube
                  {talk.startSeconds
                    ? ` from ${formatStart(talk.startSeconds)}`
                    : ""}{" "}
                  ↗
                </a>
              </div>
              <div className="lg:col-span-7">
                <VideoFacade
                  youtubeId={talk.youtubeId}
                  title={talk.title}
                  startSeconds={talk.startSeconds}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
