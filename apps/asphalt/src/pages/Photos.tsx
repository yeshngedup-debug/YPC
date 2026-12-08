import { useCallback, useEffect, useState } from "react";
import { Link } from "../lib/router";
import { PHOTOS } from "../lib/data";
import { Reveal } from "../components/Reveal";
import { ArrowLeft, ArrowRight, Camera, Close } from "../components/Icons";

export function Photos() {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;
  const photo = open ? PHOTOS[index] : null;

  const step = useCallback((delta: number) => {
    setIndex((i) => (i === null ? i : (i + delta + PHOTOS.length) % PHOTOS.length));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, step]);

  return (
    <>
      <section className="page-head">
        <span className="page-head__ghost" aria-hidden="true">
          Gallery
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / Gallery
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> {PHOTOS.length} frames · no filters worth naming
          </p>
          <h1 className="page-head__title display">
            The photo
            <br />
            wall.
          </h1>
          <p className="page-head__lead">
            Shot by whoever happens to be carrying a camera that week, mostly at the end of the night when
            everyone has stopped posing. Tap any frame to open it.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="lb-toolbar">
            <p className="eyebrow">
              <span className="eyebrow__tick" /> Latest first
            </p>
            <span className="mono-sm">
              <Camera size={12} style={{ display: "inline", verticalAlign: "-1px", marginRight: 6 }} />
              YPC archive · 2025–2026
            </span>
          </div>

          <div className="masonry">
            {PHOTOS.map((p, i) => (
              <Reveal key={p.id} delay={i % 3} className="masonry__item-wrap">
                <button
                  className="masonry__item"
                  onClick={() => setIndex(i)}
                  aria-label={`Open photo: ${p.caption}`}
                  style={{ border: 0, padding: 0, background: "none" }}
                >
                  <img
                    src={p.src}
                    alt={p.caption}
                    loading="lazy"
                    style={{ aspectRatio: `${p.w} / ${p.h}` }}
                  />
                  <span className="masonry__cap">
                    {p.caption}
                    <span>{p.credit}</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: "1px solid var(--line)",
              display: "flex",
              justifyContent: "space-between",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            <p className="body-sm" style={{ maxWidth: "52ch" }}>
              Have frames from a session that are not here? Send them to the YPC inbox and they go up.
              We credit whoever shot them.
            </p>
            <Link to="/join" className="btn btn--ghost btn--sm">
              Join &amp; get the inbox <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      {photo && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.caption}>
          <button className="lightbox__close" onClick={() => setIndex(null)} aria-label="Close">
            <Close size={16} />
          </button>

          <img src={photo.src} alt={photo.caption} />

          <div className="lightbox__bar">
            <button onClick={() => step(-1)} aria-label="Previous photo">
              <ArrowLeft size={14} />
            </button>
            <span>
              {String((index ?? 0) + 1).padStart(2, "0")} / {String(PHOTOS.length).padStart(2, "0")}
            </span>
            <span style={{ color: "var(--bone-2)" }}>{photo.caption}</span>
            <span>{photo.credit}</span>
            <button onClick={() => step(1)} aria-label="Next photo">
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
