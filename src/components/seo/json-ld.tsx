type JsonLdData = Record<string, unknown> | Array<Record<string, unknown>>;

/**
 * Renders schema.org structured data. The JSON is escaped for safe inline use;
 * no untrusted HTML is ever passed through.
 */
export function JsonLd({ data }: { data: JsonLdData }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
