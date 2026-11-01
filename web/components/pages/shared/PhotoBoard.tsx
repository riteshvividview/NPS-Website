import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import styles from "./PhotoBoard.module.css";

export interface BoardPhoto {
  src: string;
  alt: string;
  caption: string;
  /** Short mono label shown on the pinned tab, e.g. "MUSIC". */
  tag?: string;
  width?: number;
  height?: number;
}

/**
 * A pinned "contact sheet" of real school photos for secondary pages.
 * Every frame shows the whole picture (object-fit: contain, no cropping),
 * sits slightly tilted like a print on a board and straightens on hover
 * or keyboard focus to reveal its caption. Never collapses to one column:
 * two columns on phones, three on tablets, four on desktop, with the
 * first photo given a double-width feature slot from tablet up.
 */
export default function PhotoBoard({
  photos,
  eyebrow,
  title,
  note,
  tone = "light",
  accent,
  variant = "pinned",
  aspect = "3 / 2",
  toolbar,
}: {
  /** Extra controls rendered between the header and the grid (e.g. tabs). */
  toolbar?: ReactNode;
  photos: BoardPhoto[];
  eyebrow?: string;
  title?: ReactNode;
  note?: ReactNode;
  tone?: "light" | "dark";
  accent?: string;
  /** "pinned": tilted prints with tape. "mosaic": square-edged tiles whose
   *  caption rises on hover. "polaroid": upright cards that fan on hover. */
  variant?: "pinned" | "mosaic" | "polaroid";
  /** Frame ratio; the photo is always contained inside it, never cropped. */
  aspect?: string;
}) {
  return (
    <section
      className={`${styles.board} ${tone === "dark" ? styles.dark : ""} ${styles[variant]}`}
      style={{ ...(accent ? { "--board-accent": accent } : {}), "--board-aspect": aspect } as CSSProperties}
    >
      <BoardDoodles />
      {(eyebrow || title || note) && (
        <header className={styles.head}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          {title && <h2 data-enter>{title}</h2>}
          {note && <p>{note}</p>}
        </header>
      )}
      {toolbar}
      <ul className={styles.grid}>
        {photos.map((photo, i) => (
          <li
            key={photo.src}
            className={styles.frame}
            style={{ "--tilt": `${[-2.2, 1.6, -1.1, 2.4, -1.8, 1.2][i % 6]}deg` } as CSSProperties}
            tabIndex={0}
          >
            <figure>
              <span className={styles.pin} aria-hidden />
              <div className={styles.media}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width ?? 1300}
                  height={photo.height ?? 867}
                  sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
                />
              </div>
              <figcaption>
                {photo.tag && <small>{String(i + 1).padStart(2, "0")} / {photo.tag}</small>}
                <span>{photo.caption}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BoardDoodles() {
  return (
    <svg className={styles.doodles} viewBox="0 0 1200 600" aria-hidden preserveAspectRatio="none">
      <path d="M40 90c60-40 120 40 180 0s120-40 180 0" />
      <path d="M1080 520c30-30 60 30 90 0" />
      <circle cx="1120" cy="80" r="26" />
      <path d="M1120 34v-14M1120 140v-14M1166 80h14M1060 80h14M1153 47l10-10M1077 123l10-10M1153 113l10 10M1077 37l10 10" />
      <path d="M70 500l14 28 30 4-22 21 6 30-28-15-27 15 5-30-22-21 31-4z" />
    </svg>
  );
}
