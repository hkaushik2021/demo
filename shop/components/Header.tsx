"use client";

import Link from "next/link";
import { useState } from "react";
import BrandMark from "./BrandMark";
import { useCart } from "@/lib/cart";

const NAV_LINKS = [
  { href: "#new", label: "New today" },
  { href: "#grid", label: "All dresses" },
  { href: "#grid", label: "Sale" },
];

export default function Header() {
  const { totalCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-plum/15 bg-cream">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-16">
        <BrandMark />

        <nav className="hidden items-center gap-7 text-[15px] md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-foreground no-underline hover:text-plum"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 text-[15px] font-medium text-cream no-underline"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 7h12l-1 13H7L6 7z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            Cart ({totalCount})
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-plum/30 text-plum md:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-plum/15 px-6 py-3 md:hidden">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center text-[15px] text-foreground no-underline"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
