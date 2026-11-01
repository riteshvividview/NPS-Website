import Image from "next/image";
import RevealOnScroll from "@/components/pages/shared/RevealOnScroll";
import styles from "./StudentSpotlights.module.css";
import type { StudentSpotlight } from "@/content/pages/studentsAtNps";

function initials(name: string) {
  return name
    .replace(/^(Mr\.|Mrs\.|Dr\.|P\.S\.|S\.)\s*/gi, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default function StudentSpotlights({
  eyebrow,
  headline,
  intro,
  spotlights,
}: {
  eyebrow: string;
  headline: string;
  intro: string;
  spotlights: StudentSpotlight[];
}) {
  const featured = spotlights.find((s) => !s.comingSoon);
  const rest = spotlights.filter((s) => s !== featured);

  return (
    <section className={styles.section}>
      <RevealOnScroll className={styles.intro}>
        <p className={`${styles.eyebrow} js-reveal`}>{eyebrow}</p>
        <h2 className={`${styles.headline} js-reveal`}>{headline}</h2>
        <p className={`${styles.introText} js-reveal`}>{intro}</p>
      </RevealOnScroll>

      <RevealOnScroll className={styles.grid}>
        {featured && (
          <div className={`${styles.featured} js-reveal`}>
            {featured.photo ? (
              <span className={styles.featuredPhoto}>
                <Image src={featured.photo} alt={featured.name} width={1120} height={1400} sizes="(max-width: 640px) 60vw, 240px" />
              </span>
            ) : (
              <span className={styles.featuredAvatar}>{initials(featured.name)}</span>
            )}
            <div className={styles.featuredBody}>
              <h3 className={styles.featuredName}>{featured.name}</h3>
              {featured.bio?.map((p, i) => (
                <p key={i} className={styles.featuredBio}>
                  {p}
                </p>
              ))}
              {featured.works && featured.works.length > 0 && (
                <div className={styles.works}>
                  <span className={styles.worksLabel}>Published Work</span>
                  <ul>
                    {featured.works.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {rest.map((s) => (
          <div className={`${styles.card} js-reveal`} key={s.key}>
            {s.photo ? (
              <span className={styles.cardPhoto}>
                <Image src={s.photo} alt={s.name} width={1120} height={1400} sizes="(max-width: 640px) 45vw, 230px" />
              </span>
            ) : (
              <span className={styles.cardAvatar}>{initials(s.name)}</span>
            )}
            <span className={styles.cardName}>{s.name}</span>
            {s.comingSoon ? (
              <span className={styles.cardTag}>Profile coming soon</span>
            ) : (
              <>
                {s.bio?.[0] && <span className={styles.cardBio}>{s.bio[0]}</span>}
                {s.works?.map((w) => (
                  <span className={styles.cardWork} key={w}>
                    <svg viewBox="0 0 20 20" aria-hidden>
                      <path d="M3 4.5C5.5 3.5 8 3.8 10 5.5c2-1.7 4.5-2 7-1v11c-2.5-1-5-.7-7 1-2-1.7-4.5-2-7-1zM10 5.5v11" />
                    </svg>
                    “{w}”
                  </span>
                ))}
              </>
            )}
          </div>
        ))}
      </RevealOnScroll>
    </section>
  );
}
