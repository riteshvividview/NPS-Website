"use client";
import { useEffect, useRef } from "react";

/**
 * Bento hero motion: tiles reveal (staggered) when in view, numbers count
 * up once, tiles tilt towards the cursor, and `--p` (scroll progress out of
 * the hero) drives per-tile parallax in CSS.
 */
export default function BentoMotion() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const hero = marker.current?.closest<HTMLElement>("section");
    if (!hero) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hero.dataset.ready = "true";
    if (reduce) return;

    // Count-up for numeric figures.
    hero.querySelectorAll<HTMLElement>("[data-count]").forEach((el, i) => {
      const target = Number(el.dataset.count);
      const start = performance.now() + 500 + i * 120;
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / 1200));
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(tick);
      };
      el.textContent = "0";
      requestAnimationFrame(tick);
    });

    // Scroll progress.
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--p", Math.min(1, Math.max(0, -r.top / r.height)).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Cursor tilt, fine pointers only.
    const tiles = Array.from(hero.querySelectorAll<HTMLElement>("[data-bento-tile]"));
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const move = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height) - 0.5) * -10}deg`);
      el.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * 12}deg`);
      el.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    const leave = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    if (fine)
      tiles.forEach((el) => {
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
      });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      tiles.forEach((el) => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      });
    };
  }, []);
  return <span ref={marker} hidden />;
}
