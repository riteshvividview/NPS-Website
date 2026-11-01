"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import AchieverCard from "./AchieverCard";
import styles from "./AchieversGrid.module.css";
import type { Achiever, AchieverCategory, YoungAchieversContent } from "@/content/pages/youngAchievers";

const filterIcons: Record<string, string> = {
  all: "fa-solid fa-border-all",
  literary: "fa-solid fa-feather",
  sports: "fa-solid fa-trophy",
  music: "fa-solid fa-music",
  academics: "fa-solid fa-graduation-cap",
};

export default function AchieversGrid({
  filters,
  achievers,
}: {
  filters: YoungAchieversContent["filters"];
  achievers: Achiever[];
}) {
  const [active, setActive] = useState<AchieverCategory | "all">("all");
  const visible = active === "all" ? achievers : achievers.filter((a) => a.category === active);
  const count = (key: string) => (key === "all" ? achievers.length : achievers.filter((a) => a.category === key).length);

  const row = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Slide the pill under the active tab (and keep it there on resize).
  useLayoutEffect(() => {
    const place = () => {
      const btn = row.current?.querySelector<HTMLElement>("[aria-pressed='true']");
      if (!btn || !pill.current) return;
      pill.current.style.width = `${btn.offsetWidth}px`;
      pill.current.style.height = `${btn.offsetHeight}px`;
      pill.current.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  // Cards flip up into place, staggered, on every tab switch.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const cards = grid.current?.children;
    if (!cards || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Cards wipe up out of a soft blur in a diagonal wave across the grid.
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 26, clipPath: "inset(100% 0% 0% 0% round 20px)", filter: "blur(10px)" },
      {
        opacity: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0% round 0px)",
        filter: "blur(0px)",
        duration: 0.85,
        ease: "expo.out",
        stagger: { each: 0.08, grid: "auto", from: "start", axis: undefined },
        clearProps: "transform,opacity,clipPath,filter",
      },
    );
    return () => {
      tween.kill();
    };
  }, [active]);

  return (
    <section className={styles.section} id="page-collection">
      <div className={styles.filterRow} role="group" aria-label="Filter by category" ref={row}>
        <span className={styles.pill} ref={pill} aria-hidden />
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={active === f.key}
            className={`${styles.filterBtn} ${active === f.key ? styles.isActive : ""}`}
            onClick={() => setActive(f.key)}
          >
            <i className={filterIcons[f.key]} aria-hidden="true" />
            {f.label}
            <small>{count(f.key)}</small>
          </button>
        ))}
      </div>

      <p className={styles.resultCount} aria-live="polite">{visible.length} stories of possibility</p>
      <div className={styles.grid} ref={grid}>
        {visible.map((a) => (
          <AchieverCard achiever={a} key={a.name} />
        ))}
      </div>
    </section>
  );
}
