"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import s from "./CcaHero.module.css";

const cards = [
  ["carousel-img-1", "The band, mid-rehearsal", "MUSIC"],
  ["carousel-img-3", "Dance, step by step", "DANCE"],
  ["carousel-img-2", "After-school basketball", "SPORT"],
  ["img1", "Meditation and stillness", "REFLECTION"],
  ["carousel-img-4", "Presenting to visitors", "EXHIBITION"],
] as const;

const DEAL_MS = 3600;

/**
 * CCA opening art: a deck of real activity photos under a spotlight. Every
 * few seconds (or on click) the top card slides off and tucks in behind the
 * deck; a small spinning record and floating notes sit behind it.
 */
export default function CcaHeroArt() {
  const [top, setTop] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);

  const deal = () => {
    setLeaving((current) => (current === null ? top : current));
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setLeaving((c) => (c === null ? top : c)), DEAL_MS);
    return () => window.clearInterval(id);
  }, [top]);

  useEffect(() => {
    if (leaving === null) return;
    const id = window.setTimeout(() => {
      setTop((t) => (t + 1) % cards.length);
      setLeaving(null);
    }, 620);
    return () => window.clearTimeout(id);
  }, [leaving]);

  return (
    <div className={s.art}>
      <span className={s.spot} aria-hidden />
      <div className={s.record} aria-hidden>
        <span>
          FIND YOUR
          <br />
          RHYTHM
        </span>
      </div>
      <svg className={s.notes} viewBox="0 0 200 200" aria-hidden>
        <path className={s.n1} d="M30 40v24.5A6.5 5 0 1 1 26 60V46l14 4v-6z" />
        <path className={s.n2} d="M150 20l22-5v26a6 4.6 0 1 1-4-4.2V24l-14 3v18a6 4.6 0 1 1-4-4.2z" />
        <path className={s.n3} d="M170 140v24.5a6.5 5 0 1 1-4-4.5V146l14 4v-6z" />
      </svg>

      <button type="button" className={s.deck} onClick={deal} aria-label="Show the next photo">
        {cards.map(([file, caption, tag], i) => {
          const depth = (i - top + cards.length) % cards.length;
          return (
            <figure
              key={file}
              className={`${s.card} ${leaving === i ? s.leaving : ""}`}
              style={{ zIndex: cards.length - depth, ["--d" as string]: depth }}
              aria-hidden={depth !== 0}
            >
              <span className={s.photo}>
                <Image
                  src={`/page-images/cca/${file}.webp`}
                  alt={caption}
                  width={1300}
                  height={867}
                  sizes="(max-width: 899px) 80vw, 36vw"
                  priority={i === 0}
                  loading="eager"
                />
              </span>
              <figcaption>
                <small>{tag}</small>
                {caption}
              </figcaption>
            </figure>
          );
        })}
      </button>
      <span className={s.counter} aria-hidden>
        {String(top + 1).padStart(2, "0")} / {String(cards.length).padStart(2, "0")} · tap to shuffle
      </span>
    </div>
  );
}
