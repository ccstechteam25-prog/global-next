"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Home,
  FileText,
  Folder,
  Link2,
  ChevronDown,
  LayoutGrid,
  Globe,
  BookOpen,
  Award,
  Zap,
  TrendingUp,
} from "lucide-react";

/* ================= ENV ================= */
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

/* ================= HELPERS ================= */
function slugFromUrl(url) {
  if (!url) return "";
  return url.toString().split("/").filter(Boolean).pop().toLowerCase();
}

function itemToLabel(item) {
  if (item.type === "category")
    return item.category?.name || item.title || "Category";
  if (item.type === "page") return item.page_name || item.title || "Page";
  if (item.type === "custom_link")
    return item.link_text || item.title || "Link";
  return item.title || "Item";
}

function itemToUrl(item) {
  if (item.type === "custom_link" && item.url) return item.url;
  if (item.type === "page") return `/page/${slugFromUrl(item.url)}`;
  if (item.type === "category") return `/${slugFromUrl(item.url)}`;
  return "/";
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(url);
}

/* ================= ICON MAP ================= */
function getIconForItem(item) {
  const label = itemToLabel(item).toLowerCase();

  const iconMap = {
    home: Home,
    dashboard: LayoutGrid,
    category: Folder,
    page: FileText,
    news: Globe,
    blog: BookOpen,
    about: FileText,
    contact: Link2,
    services: Award,
    featured: TrendingUp,
    trending: TrendingUp,
    premium: Zap,
  };

  for (const key in iconMap) {
    if (label.includes(key)) return iconMap[key];
  }

  if (item.type === "category") return Folder;
  if (item.type === "page") return FileText;
  if (item.type === "custom_link") return Link2;

  return Folder;
}

/* ================= COMPONENT ================= */
export default function MobileSidebar({ sidebarOpen, setSidebarOpen }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCategoryId, setOpenCategoryId] = useState(null);

  const pathname = usePathname();

  const closeSidebar = () => setSidebarOpen(false);
  const toggleCategory = (id) =>
    setOpenCategoryId((prev) => (prev === id ? null : id));

  const isActive = (href) => pathname === href;

  useEffect(() => {
    async function loadMenu() {
      try {
        const res = await fetch(`${API_BASE}/api/menu/name/main-menu`);
        const json = await res.json();

        if (json?.success && json?.data?.items) {
          const items = json.data.items.map((it) => {
            const children = Array.isArray(it.children) ? it.children : [];

            if (children.length > 0) {
              return {
                id: it.id,
                type: it.type,
                title: it.title,
                url: it.url,
                category: {
                  name: it.title,
                  slug: slugFromUrl(it.url),
                  subcategories: children.map((c) => ({
                    id: c.id,
                    name: c.title,
                    slug: slugFromUrl(c.url),
                    url: c.url,
                  })),
                },
              };
            }

            return {
              id: it.id,
              type: it.type,
              title: it.title,
              url: it.url,
            };
          });

          setMenuItems(items);
        }
      } catch (err) {
        console.error("Menu load failed:", err);
      } finally {
        setLoading(false);
      }
    }

    if (sidebarOpen) loadMenu();
  }, [sidebarOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black z-40 transition-opacity ${
          sidebarOpen ? "opacity-50" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeSidebar}
      />

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-white shadow-xl z-50 transform transition-transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <span className="font-bold text-lg">GlobalReputeNews</span>
          <button onClick={closeSidebar}>✕</button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto h-[calc(100vh-70px)]">
          {loading ? (
            <div className="text-center py-8">Loading…</div>
          ) : (
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const label = itemToLabel(item);
                const url = itemToUrl(item);
                const Icon = getIconForItem(item);
                const hasChildren =
                  item.category?.subcategories?.length > 0;
                const external = isExternalUrl(url);
                const open = openCategoryId === item.id;

                if (hasChildren) {
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => toggleCategory(item.id)}
                        className="w-full flex justify-between items-center px-3 py-2 font-bold hover:bg-gray-100 rounded"
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-5 h-5" />
                          {label}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            open ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {open && (
                        <ul className="pl-6 mt-1 space-y-1">
                          {item.category.subcategories.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={`/${sub.slug}`}
                                onClick={closeSidebar}
                                className={`block py-2 ${
                                  isActive(`/${sub.slug}`)
                                    ? "text-blue-600 font-bold"
                                    : "text-gray-700"
                                }`}
                              >
                                {sub.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                }

                if (external) {
                  return (
                    <li key={item.id}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-3 py-2 font-bold hover:bg-gray-100 rounded"
                      >
                        <Icon className="w-5 h-5" />
                        {label}
                      </a>
                    </li>
                  );
                }

                return (
                  <li key={item.id}>
                    <Link
                      href={url}
                      onClick={closeSidebar}
                      className={`flex items-center gap-3 px-3 py-2 font-bold rounded ${
                        isActive(url)
                          ? "bg-blue-100 text-blue-700"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}