"use client";

import BridgeOpening from "@/components/BridgeOpening";
import BridgeChapterSigns from "@/components/BridgeChapterSigns";
import PurchaseFlowSection from "@/components/PurchaseFlowSection";
import AuthoritySection from "@/components/AuthoritySection";
import BoundedAuthoritySection from "@/components/BoundedAuthoritySection";
import MembersSection from "@/components/MembersSection";
import ControlSection from "@/components/ControlSection";
import ActivitySection from "@/components/ActivitySection";
import PermissionLayerSection from "@/components/PermissionLayerSection";
import ClosingSection from "@/components/ClosingSection";
import SiteNavigation from "@/components/SiteNavigation";
import HeroContents from "@/components/HeroContents";
import GetStartedSection from "@/components/GetStartedSection";
import SecuritySection from "@/components/SecuritySection";
import DocsSection from "@/components/DocsSection";
import RoadmapSection from "@/components/RoadmapSection";
import FAQPreviewSection from "@/components/FAQPreviewSection";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import styles from "./chapter-scenery.module.css";

export default function Home() {
  return <LanguageProvider><HomeContent /></LanguageProvider>;
}

function HomeContent() {
  const { t } = useLanguage();
  return (
    <>
      <a className="skip-link" href="#content">{t.accessibility.skip}</a>
      <main id="content" tabIndex={-1}>
        <section className="engraved-hero" id="top" aria-label={t.accessibility.hero}>
          <SiteNavigation />
          <HeroContents />
          <div className="engraved-hero-scene" id="bridge-crossing">
            <BridgeOpening />
            <BridgeChapterSigns />
          </div>
        </section>
        <div className="engraved-introduction" id="concept">
          <p>{t.hero.bodySecondary}</p>
          <p>{t.hero.bodyPrimary}</p>
        </div>
        <div className={`continuation-sheet ${styles.story}`}>
          <ActivitySection />
          <MembersSection />
          <PurchaseFlowSection />
          <AuthoritySection />
          <BoundedAuthoritySection />
          <GetStartedSection />
          <ControlSection />
          <SecuritySection />
          <PermissionLayerSection />
          <DocsSection />
          <RoadmapSection />
          <FAQPreviewSection />
        </div>
        <ClosingSection />
      </main>
    </>
  );
}
