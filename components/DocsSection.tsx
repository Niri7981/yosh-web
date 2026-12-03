import { sourceLinks } from "@/lib/links";
import { useLanguage } from "@/components/LanguageProvider";
import ChapterHeading from "@/components/ChapterHeading";

const guideHrefs = [sourceLinks.installation, sourceLinks.mcp, sourceLinks.dot, `${sourceLinks.mcp}#purchases-from-a-local-host`];

export default function DocsSection() {
  const { t } = useLanguage();
  const copy = t.docs;
  return (
    <section className="essay-section docs-section" id="docs" aria-labelledby="docs-title">
      <div className="editorial-pair editorial-inset gateway-composition">
        <div className="section-copy">
          <ChapterHeading chapter="docs" id="docs-title" text={copy.title.join("\n")} />
          <p className="editorial-body">{copy.body}</p>
        </div>
        <ul className="docs-links">
          {copy.guides.map((guide, index) => (
            <li key={guideHrefs[index]}>
              <a href={guideHrefs[index]} target="_blank" rel="noreferrer">
                <span>{guide.title}</span><span className="link-direction" aria-hidden="true">↗</span>
                <small>{guide.description}</small>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
