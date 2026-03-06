"use client";

import { useEffect, useState } from "react";
import "../../custom.css"; // Import your custom CSS for styling

/* ---------- SANITIZER (exact same as your original) ---------- */
function sanitizeHtml(htmlString: string) {
  if (!htmlString && htmlString !== "") return "";

  try {
    // DOMPurify (if you loaded it globally via script in your layout)
    if (typeof window !== "undefined" && (window as any).DOMPurify) {
      return (window as any).DOMPurify.sanitize(String(htmlString));
    }
  } catch {}

  // Fallback (works in browser)
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(htmlString), "text/html");

    doc
      .querySelectorAll("script, style, iframe, object, embed")
      .forEach((el) => el.remove());

    return doc.body.innerHTML || "";
  } catch {
    return String(htmlString).replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  }
}

/* ---------- MAIN COMPONENT ---------- */
export default function PageClient({ post }: { post: any }) {
  const [safeHtml, setSafeHtml] = useState("");

  useEffect(() => {
    const rawContent = post.text_content || post.content || post.html || "";
    const sanitized = sanitizeHtml(rawContent);
    setSafeHtml(sanitized);
  }, [post]);

  const pageTitle = post.seo_title || post.title || "Page";

  return (
    <>
      <div className="custom-page-content max-w-4xl mx-auto px-4 md:px-6">

        <div
          className="prose prose-lg max-w-none text-gray-700"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      </div>
    </>
  );
}