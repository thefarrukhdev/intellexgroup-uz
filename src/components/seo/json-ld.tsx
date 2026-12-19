import { serializeJsonLd } from "@/lib/seo";

/** Inline structured data. Server-rendered and static. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Browser extensions inject <script> tags before hydration, and React can pair them
      // with this one and report a false mismatch.
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
