"use client";

import { useRef, useState } from "react";
import type { LinkedInPost } from "@/lib/linkedin";

// LinkedIn posts in a sideways-scrolling strip. Nothing is loaded from LinkedIn until the visitor presses the button.
export type LinkedInLabels = { show: string; note: string; region: string; post: string; placeholder: string; prev: string; next: string };

export function LinkedInFeed({ posts, labels }: { posts: LinkedInPost[]; labels: LinkedInLabels }) {
  const strip = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const scroll = (dir: 1 | -1) => {
    const el = strip.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".li-card");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 400) + 20), behavior: "smooth" });
  };
  return (
    <div className="li-feed">
      <div className="li-top">
        {on ? <span /> : (
          <div className="li-ask">
            <button type="button" className="pill" onClick={() => setOn(true)}>{labels.show}</button>
            <small className="dmeta">{labels.note}</small>
          </div>
        )}
        {posts.length > 1 && (
          <div className="li-arrows">
            <button type="button" className="li-arrow" onClick={() => scroll(-1)} aria-label={labels.prev}>‹</button>
            <button type="button" className="li-arrow" onClick={() => scroll(1)} aria-label={labels.next}>›</button>
          </div>
        )}
      </div>
      <div className="li-strip" ref={strip} role="region" aria-label={labels.region} tabIndex={0}>
        {posts.map((p, i) => (
          <div key={p.urn} className="li-card" style={{ height: p.height }}>
            {on ? (
              <iframe src={`https://www.linkedin.com/embed/feed/update/${p.urn}`} title={`${labels.post} ${i + 1}`} loading="lazy" allowFullScreen />
            ) : (
              <span className="li-ph">{labels.placeholder}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
