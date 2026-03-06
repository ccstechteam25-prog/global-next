"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import NavBar from "./NavBar";
import MobileSidebar from "./MobileSidebar";
import { Home, Menu } from "lucide-react";
import Search from "./Search";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

function resolveImageUrl(img) {
  if (!img) return "";
  if (/^(https?:)?\/\//i.test(img)) return img;

  const BASE = API_BASE;
  if (img.startsWith("/site")) return `${BASE}/uploads${img}`;
  if (img.startsWith("/uploads/site")) return `${BASE}${img}`;
  return `${BASE}/${img}`;
}

export default function Header({ logo }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <header className="sticky top-0 left-0 right-0 z-50 font-sans antialiased w-full">
      {/* ───────────────── BRAND BAR ───────────────── */}
      <div className="bg-gradient-to-r from-[#0a2a52] to-[#0b3b74]">
        <div className="relative max-w-screen-xl mx-auto h-[80px] flex items-center justify-between px-4">
          {/* MOBILE MENU (LEFT) */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-white text-2xl z-20"
            aria-label="Open Menu"
          >
            <Menu />
          </button>

          {/* LOGO (CENTER ON MOBILE, LEFT ON DESKTOP) */}
          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 flex items-center gap-2 select-none"
          >
            {logo &&(
              <Image
                src={resolveImageUrl(logo)}
                alt="Global Repute News"
                width={50}
                height={50}
                className="h-12 md:h-14 object-contain"
                loading="eager"
              />
            )}
            <h1 className="inline-flex whitespace-nowrap text-white title text-2xl md:text-3xl font-extrabold tracking-wide">
              GLOBAL REPUTE
              <span className="text-red-500 ml-1">NEWS</span>
            </h1>
          </Link>

          {/* RIGHT ICONS (DESKTOP ONLY) */}
          <div className="hidden lg:flex items-center gap-5 text-white">
            <Link
              href="/"
              aria-label="Home"
              className="hover:text-red-400 transition"
            >
              <Home size={20} strokeWidth={2} />
            </Link>

            <Search />
          </div>
        </div>
      </div>

      {/* ───────────────── NAV BAR ───────────────── */}
      <NavBar />

      {/* ───────────────── MOBILE SIDEBAR ───────────────── */}
      <MobileSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
    </header>
  );
}
