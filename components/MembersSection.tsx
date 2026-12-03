import Spirit from "@/components/Spirit";
import { useLanguage } from "@/components/LanguageProvider";
import ChapterHeading from "@/components/ChapterHeading";

export default function MembersSection() {
  const { t } = useLanguage();
  const copy = t.product;
  return (
    <section className="essay-section members-section" id="product" aria-labelledby="members-title">
      <div className="editorial-pair editorial-inset product-composition">
        <div className="section-copy">
          <ChapterHeading chapter="product" id="members-title" text={copy.title.join("\n")} />
          <p className="editorial-body">{copy.body}</p>
        </div>
        <div className="members-list product-controls">
          <dl>
            {copy.controls.map((control, index) => (
              <div className="product-control" key={index}>
                <dt>{control.title}</dt><dd>{control.copy}</dd>
                {index === 0 && <div className="product-spirit"><Spirit state="focused" floating={false} interactive={false} /></div>}
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
