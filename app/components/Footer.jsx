const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

async function getFooter() {
  const res = await fetch(`${API_BASE}/api/menu/name/footer`, {
    cache: "no-store",
  });
  const json = await res.json();

  return (json?.data?.items || [])
    .sort((a, b) => a.ordering - b.ordering)
    .map(section => ({
      title: section.title,
      links: (section.children || [])
        .sort((a, b) => a.ordering - b.ordering)
        .map(child => ({
          label: child.title,
          href: child.url || "#",
          isExternal: /^(https?:)?\/\//.test(child.url || ""),
        })),
    }));
}

export default async function Footer() {
  const sections = await getFooter();

  return (
    <footer className="bg-gradient-to-b from-[#0b2d5c] to-[#081f3a] text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* Top grid */}
        <div className="grid gap-10 sm:grid-cols-1 md:grid-cols-3">
          {sections.map((section, idx) => (
            <div key={idx}>
              <h4 className="text-sm font-semibold uppercase tracking-wide text-white mb-4">
                {section.title}
              </h4>

              <ul className="space-y-2 ">
                {section.links.map((link, i) => (
                  <li key={i}>
                    <a
                      href={link.href}
                      {...(link.isExternal
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="text-[13px] text-gray-450 hover:text-white hover:underline transition"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-white/10 mt-10 pt-6 text-center text-[12px] text-gray-400">
          © {new Date().getFullYear()}{" "}
          <span className="text-white font-semibold">
            Global Repute News
          </span>
          . All rights reserved.
        </div>

      </div>
    </footer>
  );
}