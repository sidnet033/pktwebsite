"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

// A YouTube video with its own Play / Stop / Replay buttons.
// Nothing is loaded from YouTube (or Google) until the visitor presses Play: until then the page shows a cover image
// hosted on this site. After that the video runs in YouTube's privacy-enhanced mode (youtube-nocookie.com).

type YTPlayer = { playVideo(): void; pauseVideo(): void; seekTo(seconds: number, allowSeekAhead: boolean): void; destroy(): void };
type YTEvent = { target: YTPlayer; data: number };
declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiReady: Promise<void> | null = null;
function loadYouTubeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (!apiReady) {
    apiReady = new Promise<void>((resolve, reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        resolve();
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      s.onerror = () => {
        apiReady = null;
        reject(new Error("YouTube could not be loaded"));
      };
      document.head.appendChild(s);
    });
  }
  return apiReady;
}

type Status = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

export type YouTubeLabels = {
  watch: string; // aria-label of the cover button, e.g. "Play video: Title"
  play: string;
  stop: string;
  replay: string;
  controls: string;
  note: string;
  error: string;
  youtube: string;
};

export function YouTubePlayer({ videoId, poster, posterAlt, htmlLang, labels }: { videoId: string; poster: { src: string; width: number; height: number }; posterAlt: string; htmlLang: string; labels: YouTubeLabels }) {
  const holder = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  const create = useCallback(async () => {
    setStatus("loading");
    try {
      await loadYouTubeApi();
    } catch {
      setStatus("error");
      return;
    }
    if (!holder.current || !window.YT) return;
    const mount = document.createElement("div");
    holder.current.appendChild(mount);
    player.current = new window.YT.Player(mount, {
      videoId,
      host: "https://www.youtube-nocookie.com",
      width: "100%",
      height: "100%",
      playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1, hl: htmlLang },
      events: {
        onReady: (e: YTEvent) => e.target.playVideo(),
        onStateChange: (e: YTEvent) => {
          if (e.data === 1 || e.data === 3) setStatus("playing"); // playing, buffering
          else if (e.data === 2) setStatus("paused");
          else if (e.data === 0) setStatus("ended");
        },
        onError: () => setStatus("error"),
      },
    });
  }, [videoId, htmlLang]);

  const play = () => (player.current ? player.current.playVideo() : status === "loading" ? undefined : void create());
  const stop = () => player.current?.pauseVideo();
  const replay = () => {
    if (!player.current) return void (status === "loading" ? undefined : create());
    player.current.seekTo(0, true);
    player.current.playVideo();
  };

  useEffect(() => () => player.current?.destroy(), []);

  const started = status !== "idle";
  return (
    <div className="yt">
      <div className="yt-frame">
        <div ref={holder} className="yt-holder" />
        {!started && (
          <button type="button" className="yt-poster" onClick={play} aria-label={labels.watch}>
            <Image src={poster.src} alt={posterAlt} width={poster.width} height={poster.height} sizes="(max-width: 1200px) 92vw, 1100px" />
            <span className="yt-playicon" aria-hidden>
              <svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z" /></svg>
            </span>
          </button>
        )}
        {status === "loading" && <span className="yt-spin" aria-hidden />}
      </div>
      <div className="yt-bar" role="group" aria-label={labels.controls}>
        <button type="button" className="pill" onClick={play} disabled={status === "playing" || status === "loading"}><span aria-hidden>▶</span> {labels.play}</button>
        <button type="button" className="pill line" onClick={stop} disabled={status !== "playing"}><span aria-hidden>■</span> {labels.stop}</button>
        <button type="button" className="pill line" onClick={replay} disabled={status === "loading"}><span aria-hidden>↻</span> {labels.replay}</button>
      </div>
      {status === "error" ? (
        <p className="err" role="alert">{labels.error} <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer">{labels.youtube}</a></p>
      ) : (
        <small className="dmeta">{labels.note}</small>
      )}
    </div>
  );
}
