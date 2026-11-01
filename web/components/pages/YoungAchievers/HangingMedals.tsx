"use client";
import { useEffect, useRef } from "react";
import s from "./HangingMedals.module.css";

// metal: gold / silver / bronze; ribbon stripe colours.
const medals = [
  { label: "Writers", icon: "fa-solid fa-feather", metal: "gold", ribbon: ["#284f37", "#e5bd66"], len: 92 },
  { label: "Athletes", icon: "fa-solid fa-person-running", metal: "silver", ribbon: ["#b8683a", "#fbeed2"], len: 128 },
  { label: "Musicians", icon: "fa-solid fa-music", metal: "bronze", ribbon: ["#2f5f7a", "#e5bd66"], len: 104 },
  { label: "Thinkers", icon: "fa-solid fa-lightbulb", metal: "gold", ribbon: ["#7a2f3b", "#fbeed2"], len: 140 },
  { label: "Makers", icon: "fa-solid fa-screwdriver-wrench", metal: "silver", ribbon: ["#284f37", "#fbeed2"], len: 98 },
  { label: "Dreamers", icon: "fa-solid fa-star", metal: "bronze", ribbon: ["#b8683a", "#e5bd66"], len: 118 },
];

/**
 * Medals hanging from a rail. Each is a damped pendulum (angle + velocity):
 * a gentle idle sway, a push in the pointer's direction on hover/touch, and
 * a shared nudge from scroll speed.
 */
export default function HangingMedals() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-medal-swing]"));
    const state = items.map((_, i) => ({ a: (i % 2 ? 1 : -1) * 6, v: 0 }));
    let raf = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      state.forEach((p, i) => {
        // Spring back to 0 with damping; a faint idle breeze keeps it alive.
        const breeze = Math.sin(now / 1000 * 0.9 + i * 1.7) * 2.2;
        p.v += (-38 * p.a - 2.2 * p.v + breeze * 6) * dt;
        p.a += p.v * dt;
        items[i].style.transform = `rotate(${p.a.toFixed(2)}deg)`;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const push = (i: number, dx: number) => {
      state[i].v += Math.max(-120, Math.min(120, dx * 6));
    };
    const handlers = items.map((item, i) => {
      let px = 0;
      const enter = (e: PointerEvent) => {
        px = e.clientX;
      };
      const move = (e: PointerEvent) => {
        push(i, e.clientX - px);
        px = e.clientX;
      };
      const down = () => push(i, i % 2 ? 14 : -14);
      item.addEventListener("pointerenter", enter);
      item.addEventListener("pointermove", move);
      item.addEventListener("pointerdown", down);
      return () => {
        item.removeEventListener("pointerenter", enter);
        item.removeEventListener("pointermove", move);
        item.removeEventListener("pointerdown", down);
      };
    });
    // Each medal gets its own random direction and strength, re-rolled
    // whenever a new scroll gesture starts (after ~250ms of stillness).
    const roll = () => items.map(() => (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 1.3));
    let gains = roll();
    let idle = 0;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      const now = performance.now();
      if (now - idle > 250) gains = roll();
      idle = now;
      state.forEach((p, i) => (p.v += Math.max(-55, Math.min(55, Math.abs(dy) * gains[i]))));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      handlers.forEach((off) => off());
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className={s.wrap} ref={root} aria-label="Writers, athletes, musicians, thinkers, makers, dreamers">
      <span className={s.rail} aria-hidden />
      <ul className={s.row}>
        {medals.map((m, i) => (
          <li key={m.label} style={{ ["--len" as string]: `${m.len}px`, ["--i" as string]: i }}>
            <span className={s.pin} aria-hidden />
            <div className={s.swing} data-medal-swing>
              <span
                className={s.ribbon}
                style={{ ["--c1" as string]: m.ribbon[0], ["--c2" as string]: m.ribbon[1] }}
                aria-hidden
              />
              <span className={s.ring} aria-hidden />
              <span className={`${s.medal} ${s[m.metal]}`}>
                <i className={m.icon} aria-hidden="true" />
              </span>
              <small className={s.label}>{m.label}</small>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
