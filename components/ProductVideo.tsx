import { useLanguage } from "@/components/LanguageProvider";

export default function ProductVideo() {
  const { t } = useLanguage();
  const copy = t.control;
  return (
    <figure className="product-media">
      <video className="product-video" src="/videos/yosh-demo-v11.mp4" poster="/videos/yosh-demo-v11-poster.jpg" controls playsInline preload="metadata" aria-label={copy.videoAria}>
        {copy.videoUnsupported}
      </video>
      <figcaption className="media-caption"><span>{copy.videoCaption}</span><span>{copy.videoType}</span></figcaption>
    </figure>
  );
}
