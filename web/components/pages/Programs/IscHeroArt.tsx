"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import s from "./IscHero.module.css";

const slides = [
  ["school-affiliations-and-accreditations-img1", "Study circles in the library"],
  ["school-affiliations-and-accreditations-img3", "Notes, shared under the trees"],
  ["school-affiliations-and-accreditations-img4", "The senior batch"],
  ["school-affiliations-and-accreditations-img5", "Books in hand, futures in view"],
] as const;

// Positions are percentages of the square board; `depth` scales the
// scroll parallax, `delay` staggers the slap-on entrance. `mobile` stickers
// stay on phones; the rest would crowd the small board.
const stickers: { file: string; mobile?: boolean; alt: string; w: number; h: number; pos: Record<string, string>; rot: number; depth: number; delay: number }[] = [
  // Desktop: varied sizes, each overlapping an edge or corner of the photo.
  { file: "forest-green-xi-xii-award-badge", mobile: true, alt: "XI & XII award badge", w: 584, h: 700, pos: { left: "-5%", top: "6%", width: "21%" }, rot: -14, depth: 1.2, delay: 0.9 },
  { file: "golden-paper-plane-sticker", alt: "", w: 700, h: 449, pos: { left: "60%", top: "6%", width: "15%" }, rot: -8, depth: 2, delay: 1.05 },
  { file: "graduation-cap-and-diploma-sticker", mobile: true, alt: "", w: 677, h: 700, pos: { right: "-4%", top: "7%", width: "19%" }, rot: 12, depth: 1.5, delay: 1.2 },
  { file: "creative-gear-lightbulb-sticker", alt: "", w: 590, h: 700, pos: { right: "-7%", top: "44%", width: "12%" }, rot: 14, depth: 2.4, delay: 1.35 },
  { file: "rising-chart-arrow-sticker", mobile: true, alt: "", w: 700, h: 677, pos: { right: "-1%", bottom: "9%", width: "18%" }, rot: -9, depth: 1.1, delay: 1.5 },
  { file: "forest-green-globe-sticker-with-gold-accents", alt: "", w: 596, h: 700, pos: { right: "22%", bottom: "5%", width: "11%" }, rot: 8, depth: 1.8, delay: 1.65 },
  { file: "physics-economics-and-english-book-stack", mobile: true, alt: "", w: 700, h: 550, pos: { left: "-3%", bottom: "10%", width: "21%" }, rot: 7, depth: 1.3, delay: 1.8 },
  { file: "atom-and-flask-sticker-science-set", alt: "", w: 700, h: 614, pos: { left: "-9%", top: "42%", width: "15%" }, rot: -10, depth: 2.2, delay: 1.95 },
];

const SLIDE_MS = 4200;

export default function IscHeroArt() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // The outgoing photo stays fully opaque underneath while the next one
  // fades in on top, so the frame never shows a see-through blend.
  const [started, setStarted] = useState(false);
  const prev = started ? (active + slides.length - 1) % slides.length : -1;
  const [offsets, setOffsets] = useState<Record<number, { x: number; y: number }>>({});
  const [dragging, setDragging] = useState<number | null>(null);
  const drag = useRef<{ i: number; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  // Click count per sticker; used as a key so the flip replays every click.
  const [popped, setPopped] = useState<Record<number, number>>({});
  const burstId = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setStarted(true);
      setActive((a) => (a + 1) % slides.length);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = root.current;
    const hero = el?.closest<HTMLElement>("section");
    if (!el || !hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--isc-p", Math.min(1, Math.max(0, -r.top / r.height)).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Drag stickers around the board — fine pointers only, so touch
  // scrolling on phones is never hijacked.
  const canDrag = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const onDown = (i: number) => (e: ReactPointerEvent<HTMLSpanElement>) => {
    const o = offsets[i] ?? { x: 0, y: 0 };
    drag.current = { i, sx: e.clientX, sy: e.clientY, ox: o.x, oy: o.y, moved: false };
    if (canDrag()) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (!d || !canDrag()) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    d.moved = true;
    setDragging(d.i);
    setOffsets((prev) => ({ ...prev, [d.i]: { x: d.ox + dx, y: d.oy + dy } }));
  };
  // A press that didn't travel is a click/tap: flip the sticker and burst.
  const onUp = (e: ReactPointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(null);
    if (!d || d.moved || !root.current) return;
    const box = root.current.getBoundingClientRect();
    const id = burstId.current++;
    setBursts((b) => [...b, { id, x: e.clientX - box.left, y: e.clientY - box.top }]);
    setPopped((p) => ({ ...p, [d.i]: (p[d.i] ?? 0) + 1 }));
    window.setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1100);
  };
  const onCancel = () => {
    drag.current = null;
    setDragging(null);
  };

  return (
    <div className={s.art} ref={root}>
      <figure className={s.frame}>
        <span className={s.tape} aria-hidden />
        <span className={s.photo}>
          {slides.map(([file, caption], i) => (
            <Image
              key={file}
              src={`/page-images/isc/${file}.webp`}
              alt={caption}
              width={1200}
              height={800}
              sizes="(max-width: 899px) 70vw, 32vw"
              priority={i === 0}
              loading="eager"
              className={i === active ? (started ? s.slideOn : s.slideFirst) : i === prev ? s.slidePrev : s.slide}
            />
          ))}
        </span>
        <figcaption key={active}>{slides[active][1]}</figcaption>
      </figure>

      {stickers.map((st, i) => {
        const o = offsets[i];
        return (
          <span
            key={st.file}
            className={`${s.sticker} ${dragging === i ? s.isDragging : ""} ${st.mobile ? "" : s.desktopOnly}`}
            style={
              {
                ...st.pos,
                "--rot": `${st.rot}deg`,
                "--depth": st.depth,
                "--delay": `${st.delay}s`,
                "--float": `${5 + (i % 4)}s`,
                "--dx": `${o?.x ?? 0}px`,
                "--dy": `${o?.y ?? 0}px`,
                zIndex: dragging === i ? 20 : 3 + i,
              } as unknown as CSSProperties
            }
            onPointerDown={onDown(i)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onCancel}
            aria-hidden={!st.alt}
          >
            <span key={popped[i] ?? 0} className={`${s.stickerInner} ${popped[i] ? s.isPopped : ""}`}>
              <Image src={`/page-images/isc/stickers/${st.file}.webp`} alt={st.alt} width={st.w} height={st.h} sizes="(max-width: 899px) 26vw, 12vw" draggable={false} />
            </span>
          </span>
        );
      })}

      {bursts.map((b) => (
        <span key={b.id} className={s.burst} style={{ left: b.x, top: b.y }} aria-hidden>
          {Array.from({ length: 14 }, (_, k) => (
            <i
              key={k}
              style={
                {
                  "--a": `${(360 / 14) * k + (k % 2) * 9}deg`,
                  "--d": `${48 + (k % 3) * 22}px`,
                  "--c": ["#e5bd66", "#d9826b", "#f7f3ea", "#7fb08f"][k % 4],
                } as unknown as CSSProperties
              }
              className={k % 3 === 0 ? s.sparkle : undefined}
            />
          ))}
          <b />
        </span>
      ))}

    </div>
  );
}
