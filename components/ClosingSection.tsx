import Image from "next/image";
import BrandGhost from "@/components/BrandGhost";
import { sourceLinks } from "@/lib/links";
import { useLanguage } from "@/components/LanguageProvider";

export default function ClosingSection() {
  const { t } = useLanguage();
  return (
    <footer id="bridge-ending" className="engraved-footer" aria-labelledby="closing-title">
      <div className="engraved-footer-content">
        <div className="engraved-brand" aria-hidden="true"><BrandGhost /><span lang="en">Yosh</span></div>
        <h2 className="engraved-closing-statement" id="closing-title">{t.closing.statement[0]} {t.closing.statement[1]}</h2>
        <nav className="engraved-footer-links" aria-label={t.accessibility.resources}>
          <a href="#top">Yosh</a>
          <a href={sourceLinks.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href="#docs">{t.nav.docs}</a>
          <a href="#get-started">{t.nav.getStarted}</a>
        </nav>
        <p className="engraved-copyright">{t.closing.copyright}</p>
      </div>
      <div className="engraved-footer-scene" aria-hidden="true">
        <Image src="/engraving/castle-crossing.webp" alt="" fill sizes="(max-width: 700px) 900px, 100vw" />
      </div>
    </footer>
  );
}
