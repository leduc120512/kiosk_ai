interface JsonLdProps {
  duLieu: Record<string, unknown>;
}

/** Dữ liệu có cấu trúc schema.org cho Google. Render ở server. */
export function JsonLd({ duLieu }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" để chuỗi nội dung không đóng được thẻ script.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(duLieu).replace(/</g, "\\u003c") }}
    />
  );
}
