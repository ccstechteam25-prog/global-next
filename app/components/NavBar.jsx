"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

function isExternalUrl(url) {
  return /^https?:\/\//i.test(url);
}

export default function NavBar() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);
  const pathname = usePathname();

  /* ---------- LOAD MENU ---------- */
  useEffect(() => {
    async function loadMenu() {
      try {
        const res = await fetch(`${API_BASE}/api/menu/name/main-menu`, {
          cache: "no-store",
        });
        const json = await res.json();

        if (json.success && Array.isArray(json.data?.items)) {
          setMenuItems(
            json.data.items.sort(
              (a, b) => (a.ordering ?? 0) - (b.ordering ?? 0)
            )
          );
        }
      } catch (e) {
        console.error("Menu load error:", e);
      } finally {
        setLoading(false);
      }
    }
    loadMenu();
  }, []);

  /* ---------- CLICK OUTSIDE ---------- */
  useEffect(() => {
    function close(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (loading) {
    return (
      <nav className="bg-[#0b2a4a] text-white px-6 py-2">
        Loading menu…
      </nav>
    );
  }

  return (
    <nav
      ref={navRef}
      className="bg-[#0b2a4a] text-white border-t border-[#123b63]"
    >
      <div className="hidden lg:flex max-w-screen-xl mx-auto">
        <ul className="flex items-center gap-3 h-[44px]">
          {menuItems.map((item) => {
            const hasChildren = item.children?.length > 0;
            const isActive = pathname === item.url;

            return (
              <li key={item.id} className="relative">
                <div
                  className="relative"
                  onMouseEnter={() => hasChildren && setOpenDropdown(item.id)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  {/* TOP LEVEL */}
                  {item.type === "custom_link" ? (
                    <a
                      href={item.url}
                      target={isExternalUrl(item.url) ? "_blank" : "_self"}
                      rel="noopener noreferrer"
                      className="px-3 py-2 text-[14px] font-semibold hover:bg-[#123b63] rounded-sm block"
                    >
                      {item.title}
                    </a>
                  ) : (
                    <Link
                      href={item.url}
                      className={[
                        "px-3 py-2 text-[14px] font-semibold block rounded-sm transition",
                        isActive
                          ? "bg-gray-200 text-black"
                          : "hover:bg-[#123b63]",
                      ].join(" ")}
                    >
                      {item.title}
                    </Link>
                  )}

                  {/* DROPDOWN */}
                  {hasChildren && openDropdown === item.id && (
                    <ul className="absolute left-0 top-full min-w-[220px] bg-white text-black shadow-xl z-50">
                      {item.children
                        .sort(
                          (a, b) =>
                            (a.ordering ?? 0) - (b.ordering ?? 0)
                        )
                        .map((child) => {
                          const childActive = pathname === child.url;

                          return (
                            <li key={child.id}>
                              <Link
                                href={child.url}
                                onClick={() => setOpenDropdown(null)}
                                className={[
                                  "block px-4 py-2 text-[13px] transition",
                                  childActive
                                    ? "bg-[#0b2d5c] text-white"
                                    : "text-black hover:bg-[#0b2d5c] hover:text-white",
                                ].join(" ")}
                              >
                                {child.title}
                              </Link>
                            </li>
                          );
                        })}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}