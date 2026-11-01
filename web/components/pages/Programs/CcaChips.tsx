"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./CcaHero.module.css";

const chips = [
  ["Voice", "fa-solid fa-microphone-lines"],
  ["Movement", "fa-solid fa-person-running"],
  ["Imagination", "fa-solid fa-lightbulb"],
  ["Teamwork", "fa-solid fa-people-group"],
  ["Purpose", "fa-solid fa-heart"],
] as const;

/**
 * Scroll-driven chip strip: `--p` (0 → 1 as the strip travels from the
 * bottom of the screen to its upper third) draws the connecting line, moves
 * the dot along it and lights each chip in turn; chips ripple in a wave.
 */
export default function CcaChips() {
  const root = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(-1);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      el.style.setProperty("--p", p.toFixed(3));
      setLit(p <= 0.02 ? -1 : Math.min(chips.length - 1, Math.floor(p * chips.length)));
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

  return (
    <div className={s.strip} ref={root}>
      <span className={s.line} aria-hidden>
        <b />
        <i>
          <em />
          <em />
          <em />
        </i>
      </span>
      <ul className={s.chips}>
        {chips.map(([label, icon], i) => (
          <li
            key={label}
            className={`${i <= lit ? s.chipLit : ""} ${i === lit ? s.chipCurrent : ""}`}
            style={{ "--i": i, animationDelay: `${0.15 + i * 0.12}s` } as unknown as CSSProperties}
          >
            <i className={icon} aria-hidden="true" />
            <span>{label}</span>
            <small aria-hidden>{String(i + 1).padStart(2, "0")}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
