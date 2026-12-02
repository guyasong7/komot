"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!navRef.current) return;
    gsap.fromTo(
      navRef.current,
      { opacity: 0, y: -16 },
      { opacity: 1, y: 0, duration: 0.6, delay: 0.1, ease: "power3.out" }
    );
  }, { scope: navRef });

  return (
    <nav className="relative z-20 flex justify-center pt-6 px-4" ref={navRef}>
      <div
        className="flex items-center gap-4 md:gap-6 px-4 py-2.5 rounded-full"
        style={{
          backgroundColor: "rgba(255,255,255,0.95)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "#166534" }}
          >
            <span
              className="font-bold text-base"
              style={{ color: "#FFFFFF", fontFamily: "var(--font-jakarta)" }}
            >
              M
            </span>
          </div>
          <span
            className="font-bold text-sm tracking-tight hidden sm:block"
            style={{ color: "#166534", fontFamily: "var(--font-jakarta)" }}
          >
            myCUIB
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-5">
          {[
            { label: "Courses", href: "#courses" },
            { label: "Blog", href: "#blog" },
            { label: "About", href: "#about" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs font-semibold tracking-widest uppercase transition-colors duration-200 hover:opacity-70"
              style={{ color: "#475569", letterSpacing: "0.08em" }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Sign In */}
        <Link
          href="/auth/login"
          className="text-xs font-semibold tracking-widest uppercase px-5 py-2.5 rounded-full transition-all duration-200 cursor-pointer"
          style={{
            backgroundColor: "#166534",
            color: "#FFFFFF",
            letterSpacing: "0.06em",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "#15803D";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "#166534";
          }}
        >
          Sign In
        </Link>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-1.5 rounded-full transition-colors duration-200"
          style={{ color: "#475569" }}
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div
          className="absolute top-20 left-4 right-4 rounded-2xl p-4 flex flex-col gap-2"
          style={{
            backgroundColor: "rgba(255,255,255,0.97)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.14)",
          }}
        >
          {[
            { label: "Courses", href: "#courses" },
            { label: "Blog", href: "#blog" },
            { label: "About", href: "#about" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200"
              style={{ color: "#1E293B" }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
