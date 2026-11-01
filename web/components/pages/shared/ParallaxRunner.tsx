"use client";
import { useEffect } from "react";

/**
 * Lightweight scroll + pointer parallax for decorative elements.
 * - `data-parallax="0.15"`: drifts vertically at that fraction of the
 *   element's offset from the viewport centre (negative = opposite way).
 * - `data-tilt`: leans gently towards the pointer while hovered.
 * Disabled under prefers-reduced-motion.
 */
export default function ParallaxRunner() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      for (const el of layers) {
        const rect = el.parentElement!.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > window.innerHeight + 200) continue;
        const speed = parseFloat(el.dataset.parallax || "0.1");
        el.style.translate = `0 ${((rect.top + rect.height / 2 - mid) * speed).toFixed(1)}px`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const tilts = Array.from(document.querySelectorAll<HTMLElement>("[data-tilt]"));
    const move = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(700px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-6px)`;
    };
    const leave = (e: PointerEvent) => {
      (e.currentTarget as HTMLElement).style.transform = "";
    };
    for (const el of tilts) {
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      for (const el of tilts) {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      }
    };
  }, []);
  return null;
}
