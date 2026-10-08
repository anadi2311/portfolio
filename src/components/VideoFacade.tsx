"use client";

import Image from "next/image";
import { useState } from "react";

type VideoFacadeProps = {
  youtubeId: string;
  title: string;
  startSeconds?: number;
};

/** Poster first; the YouTube player loads only when asked for. */
export function VideoFacade({ youtubeId, title, startSeconds }: VideoFacadeProps) {
  const [playing, setPlaying] = useState(false);
  const params = new URLSearchParams({ autoplay: "1", rel: "0" });
  if (startSeconds) params.set("start", String(startSeconds));

  return (
    <div className="relative aspect-video overflow-hidden rounded-[3px] bg-paper-2 ring-1 ring-rule">
      {playing ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?${params}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 size-full"
          aria-label={`Play: ${title}`}
        >
          <Image
            src={`https://i.ytimg.com/vi/${youtubeId}/sddefault.jpg`}
            alt=""
            fill
            sizes="(min-width: 1024px) 52rem, 100vw"
            className="object-cover saturate-[0.7] transition duration-700 group-hover:scale-[1.015] group-hover:saturate-100"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(5_9_12/0.45))]"
          />
          <span
            aria-hidden
            className="absolute bottom-5 left-5 inline-flex items-center gap-3 rounded-full bg-[rgb(8_12_14/0.72)] py-2 pl-2 pr-4 text-[0.8125rem] text-[#e6e9e4] backdrop-blur-sm transition-colors group-hover:bg-[rgb(8_12_14/0.88)]"
          >
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#e6e9e4] text-[#0a0f12]">
              <svg width="10" height="10" viewBox="0 0 10 10">
                <path d="M2.5 1.2 8.6 5 2.5 8.8z" fill="currentColor" />
              </svg>
            </span>
            Play
          </span>
        </button>
      )}
    </div>
  );
}
