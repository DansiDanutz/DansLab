import { jsonLdText, type JsonLdObject } from "@/lib/structured-data";

/** Structured data for search engines. Renders nothing a visitor can see. */
export function JsonLd({ data }: { data: JsonLdObject }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />;
}
