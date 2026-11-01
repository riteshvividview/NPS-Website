"use client";
import { useEffect, useRef } from "react";

/**
 * Drives the PhotoFan spread from scroll: sets `--fan` on the fan from 0
 * (stacked, as it enters the bottom of the screen) to 1 (fully spread, by
 * the time it reaches the upper-middle). Without JS or with reduced motion
 * the CSS default of 1 leaves it spread.
 */
export default function FanScroll() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fan = marker.current?.parentElement;
    if (!fan || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = fan.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the fan's top is at the viewport bottom; 1 at 40% from the top.
      const p = (vh - r.top) / (vh * 0.6);
      const eased = 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
      fan.style.setProperty("--fan", eased.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return <span ref={marker} hidden />;
}
