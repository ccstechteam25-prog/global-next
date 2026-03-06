export function getApiBase() {
  const base = process.env.NEXT_PUBLIC_API_BASE;

  if (!base) {
    console.warn("⚠️ NEXT_PUBLIC_API_BASE is not defined");
    return "";
  }

  return base.replace(/\/+$/, "");
}