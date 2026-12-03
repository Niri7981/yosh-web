import { useLanguage } from "@/components/LanguageProvider";
import { activateChapterSign } from "@/components/ChapterHeading";
import { primaryChapters } from "@/lib/links";
import styles from "./BridgeChapterSigns.module.css";

export default function BridgeChapterSigns({ mode = "hero" }: { mode?: "hero" | "footer" }) {
  const { t } = useLanguage();
  const labels = [t.nav.product, t.nav.howItWorks, t.nav.docs, t.nav.roadmap];

  return (
    <nav className={styles.signs} data-mode={mode} aria-label={t.nav.chapters}>
      {primaryChapters.map(({ href }, index) => (
        <div className={styles.sign} key={href}>
          <svg data-bridge-post className={styles.post} viewBox="0 0 24 112" preserveAspectRatio="none" aria-hidden="true">
            <path d="M4 111v-5h2v-7l2-2V80l1-2v-7l-1-2V22H6v-4h3v-3H7v-4h2a5 5 0 1 1 6 0h2v4h-2v3h3v4h-2v47l-1 2v7l1 2v17l2 2v7h2v5Z" />
            <path className={styles.postDetails} d="M10 7c0-2 1-3 3-3m-4 7h6m-7 3h8m-7 7h6m-5 41 4-3m-4 8 4-3m-5 5 6-1m-6 3h6m-6 7h6m-4-6v5m2-5v5m-5 3h8m-6 2v14m2-14v14m2-14v12m-7 5h10m-11 2h12m-10 1v5m2-5v5m2-5v5m2-5v5m2-5v5m-11 1h14m-16 3h16" />
          </svg>
          <a data-bridge-sign={href.slice(1)} className={styles.link} href={href} onClick={activateChapterSign}>
            <svg data-bridge-plaque className={styles.plaque} viewBox="0 0 132 40" preserveAspectRatio="none" aria-hidden="true">
              <path className={styles.face} d="M9 2h114c0 4 3 7 7 7v22c-4 0-7 3-7 7H9c0-4-3-7-7-7V9c4 0 7-3 7-7Z" />
              <path className={styles.inset} d="M12 5h108c1 3 3 5 7 6v18c-4 1-6 3-7 6H12c-1-3-3-5-7-6V11c4-1 6-3 7-6Z" />
              <path className={styles.grain} d="M12 7h20m3 0h6m53 0h24m5 4v13m-5 9h-14m-4 0h-4m-58 0H14m-5-3v-8m2-3v-7m3-2 3-3m100 25 4-3m0 3 3-2M17 34l5-2m2 2 5-2m2 2 5-2" />
            </svg>
            <span>{labels[index]}</span>
          </a>
        </div>
      ))}
    </nav>
  );
}
