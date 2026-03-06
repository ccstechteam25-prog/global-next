// components/JsonLd.jsx
// Renders structured data <script> tags — use inside a Server Component or layout

export default function JsonLd({ data = [] }) {
  if (!data?.length) return null;
  return (
    <>
      {data.map((item, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
    </>
  );
}