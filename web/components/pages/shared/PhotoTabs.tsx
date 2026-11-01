"use client";
import { useState, type ComponentProps } from "react";
import PhotoBoard, { type BoardPhoto } from "./PhotoBoard";
import styles from "./PhotoBoard.module.css";

/** A PhotoBoard whose photos are split into named albums behind pill tabs. */
export default function PhotoTabs({
  albums,
  ...board
}: Omit<ComponentProps<typeof PhotoBoard>, "photos" | "toolbar"> & {
  albums: { name: string; photos: BoardPhoto[] }[];
}) {
  const [active, setActive] = useState(0);
  return (
    <PhotoBoard
      {...board}
      photos={albums[active].photos}
      toolbar={
        <div className={styles.tabs} role="tablist">
          {albums.map((album, i) => (
            <button
              key={album.name}
              role="tab"
              aria-selected={active === i}
              onClick={() => setActive(i)}
            >
              {album.name}
              <small>{album.photos.length}</small>
            </button>
          ))}
        </div>
      }
    />
  );
}
