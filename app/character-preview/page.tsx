import { notFound } from "next/navigation";
import CharacterPreview from "./CharacterPreview";

export default function CharacterPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <CharacterPreview />;
}
