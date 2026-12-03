import { useLanguage } from "@/components/LanguageProvider";
import ChapterHeading from "@/components/ChapterHeading";

export default function RoadmapSection() {
  const { t } = useLanguage();
  const copy = t.roadmap;
  return (
    <section className="essay-section roadmap-section" id="roadmap" aria-labelledby="roadmap-title">
      <div className="editorial-pair editorial-inset gateway-composition">
        <div className="section-copy">
          <ChapterHeading chapter="roadmap" id="roadmap-title" text={copy.title.join("\n")} />
          <p className="editorial-body">{copy.body}</p>
        </div>
        <div className="roadmap-groups">
          <div><h3 className="quiet-label">{copy.planned}</h3><ul>{copy.plannedItems.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div><h3 className="quiet-label">{copy.exploring}</h3><ul>{copy.exploringItems.map((item) => <li key={item}>{item}</li>)}</ul></div>
        </div>
      </div>
    </section>
  );
}
