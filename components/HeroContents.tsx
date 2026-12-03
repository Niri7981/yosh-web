import { useLanguage } from "@/components/LanguageProvider";
import TypedText from "@/components/TypedText";

export default function HeroContents() {
  const { locale, t } = useLanguage();

  return (
    <div className="engraved-hero-content">
      <style>{"@media (prefers-reduced-motion: no-preference) { ::highlight(yosh-untyped) { color: transparent; } }"}</style>
      <TypedText key={locale} as="h1" className="engraved-heading" text={t.hero.statement} />
      <p className="engraved-subtitle">{t.hero.subtitle}</p>
      <div className="engraved-actions">
        <a className="engraved-button engraved-button-primary" href="#get-started">
          {t.getStarted.downloadLabel}<span aria-hidden="true">→</span>
        </a>
        <a className="engraved-button" href="#activity">{t.hero.exampleLink}</a>
        <a className="engraved-docs" href="#docs">{t.nav.docs}</a>
      </div>
      <p className="engraved-version"><span>{t.hero.hosts}</span><span>{t.hero.dotAccess}</span></p>
    </div>
  );
}
