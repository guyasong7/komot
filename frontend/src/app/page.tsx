"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowRight, FiUsers, FiBookOpen, FiFileText, FiCalendar, FiZap, FiCheckCircle, FiMail, FiPhone, FiMapPin } from "react-icons/fi";
import { useStaggerIn, useSlideUp, useCardRevealOnScroll } from "@/lib/animations";

const partners = [
  { name: "CUIB IT Club", logo: "/partners/cuib-it-club.png" },
  { name: "CUIB", logo: "/partners/cuib.png" },
  { name: "Economy of Communion", logo: "/partners/eoc.png" },
  { name: "Koraa", logo: "/partners/koraa.png" },
  { name: "SIA Market Space", logo: "/partners/sia.png" },
];

// Duplicate for seamless infinite loop
const marqueeItems = [...partners, ...partners, ...partners];

const features = [
  {
    icon: FiFileText,
    title: "Past Questions",
    description: "A growing archive of exam papers from every department, searchable by course code and year.",
    color: "#166534",
    bg: "#F0FDF4",
  },
  {
    icon: FiBookOpen,
    title: "Student Guides",
    description: "Step-by-step walkthroughs for registration, fee receipts, results and campus platforms.",
    color: "#16A34A",
    bg: "#DCFCE7",
  },
  {
    icon: FiCalendar,
    title: "Academic Updates",
    description: "Timetables, academic calendars, deadlines and announcements in one organized feed.",
    color: "#D97706",
    bg: "#FFF7ED",
  },
  {
    icon: FiZap,
    title: "Built for Speed",
    description: "Find, preview and download any resource in seconds. No clutter, no dead links.",
    color: "#475569",
    bg: "#F1F5F9",
  },
];

const footerLinks = {
  Platform: [
    { label: "Past Questions", href: "/dashboard/past-questions" },
    { label: "Student Guides", href: "/dashboard/guides" },
    { label: "Academic Updates", href: "/dashboard/academic-updates" },
  ],
  Account: [
    { label: "Sign Up", href: "/auth/register" },
    { label: "Sign In", href: "/auth/login" },
    { label: "My Profile", href: "/dashboard/profile" },
  ],
  University: [
    { label: "CUIB Official Site", href: "https://cuib-cameroon.org", target: "_blank" },
    { label: "Student Portal", href: "https://cuib-cameroon.org", target: "_blank" },
  ],
};

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const floatingCardRef = useRef<HTMLDivElement>(null);

  useStaggerIn(heroRef, "[data-animate]", { delay: 0.15, stagger: 0.12 });
  useSlideUp(floatingCardRef, { delay: 0.55, duration: 0.75, distance: 60 });
  useCardRevealOnScroll(featuresRef, "[data-card]");

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFFFF" }}>
      {/* ============ HERO ============ */}
      <section
        className="relative min-h-screen flex flex-col overflow-hidden"
        style={{ background: "linear-gradient(160deg, #14532D 0%, #166534 45%, #15803D 100%)" }}
      >
        {/* Background dot pattern */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
          aria-hidden="true"
        />

        {/* Glow accents */}
        <div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(22,163,74,0.25), transparent 65%)" }}
          aria-hidden="true"
        />

        {/* ── Navbar ── */}
        <nav className="relative z-10 w-full px-4 py-4">
          <div className="max-w-6xl mx-auto">
            <div
              className="flex items-center justify-between px-4 py-2.5 rounded-full"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
              }}
            >
              {/* Logo */}
              <Link href="/" className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-white text-sm"
                  style={{ backgroundColor: "#166534" }}
                >
                  K
                </div>
                <span className="font-bold text-base tracking-tight" style={{ color: "#1E293B" }}>myCUIB</span>
              </Link>

              {/* Nav links — hidden on mobile */}
              <div className="hidden md:flex items-center gap-8 text-sm font-medium">
                {["Past Questions", "Student Guides", "Academic Updates"].map((item) => (
                  <Link
                    key={item}
                    href={item === "Past Questions" ? "/dashboard/past-questions" : item === "Student Guides" ? "/dashboard/guides" : "/dashboard/academic-updates"}
                    className="transition-colors duration-200"
                    style={{ color: "#475569" }}
                    onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = "#166534"}
                    onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = "#475569"}
                  >
                    {item}
                  </Link>
                ))}
              </div>

              {/* CTA */}
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className="hidden md:block text-sm font-semibold transition-colors"
                  style={{ color: "#475569" }}
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  className="text-xs md:text-sm font-semibold px-4 py-2 rounded-full transition-all duration-200 hover:shadow-lg cursor-pointer"
                  style={{ backgroundColor: "#166534", color: "#FFFFFF", boxShadow: "0 4px 14px rgba(22,101,52,0.3)" }}
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-24 pt-6 md:pt-8" ref={heroRef}>
          <div className="max-w-4xl mx-auto text-center space-y-5 md:space-y-8">
            {/* Badge */}
            <span
              data-animate
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
              style={{ backgroundColor: "rgba(255,255,255,0.12)", color: "#DCFCE7" }}
            >
              <FiCheckCircle className="w-3.5 h-3.5" />
              Powered by CUIB IT Club
            </span>

            {/* Headline */}
            <h1 data-animate className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-white leading-[1.1] tracking-tight">
              Make University{" "}
              <br className="hidden sm:block" />
              Life{" "}
              <span
                className="inline-block px-3 py-1 sm:px-5 sm:py-1.5 rounded-2xl border border-white/20"
                style={{ backgroundColor: "rgba(255,255,255,0.15)", backdropFilter: "blur(6px)" }}
              >
                Easier.
              </span>
            </h1>

            {/* Subtext */}
            <p data-animate className="text-white/90 text-base md:text-xl max-w-2xl mx-auto leading-relaxed">
              Your ultimate companion on the road to a{" "}
              <Link href="#" className="underline underline-offset-4 hover:text-white transition-colors" style={{ textDecorationColor: "#D97706" }}>
                4.0 GPA.
              </Link>
            </p>

            {/* CTA Buttons */}
            <div data-animate className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <Link
                href="/auth/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white px-6 py-3 rounded-full font-semibold text-sm md:text-base transition-all duration-200 hover:shadow-2xl hover:-translate-y-0.5 cursor-pointer"
                style={{ color: "#166534", boxShadow: "0 10px 30px rgba(0,0,0,0.18)" }}
              >
                <FiBookOpen className="w-4 h-4" />
                Explore Courses
              </Link>
              <Link
                href="/auth/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-white px-6 py-3 rounded-full font-semibold text-sm md:text-base transition-all duration-200 hover:shadow-2xl hover:-translate-y-0.5 hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: "#16A34A", boxShadow: "0 10px 30px rgba(22,163,74,0.35)" }}
              >
                Start Learning Free
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── Floating Search Card ── */}
        <div className="relative z-10 px-4 pb-0">
          <div
            ref={floatingCardRef}
            className="max-w-3xl mx-auto rounded-t-3xl p-4 md:p-8"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 -8px 40px rgba(20,83,45,0.2), 0 24px 60px rgba(0,0,0,0.12)",
            }}
          >
            {/* Category pills */}
            <div className="flex gap-2 mb-4">
              {["Exam Prep", "University"].map((cat) => (
                <span
                  key={cat}
                  className="px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all duration-200"
                  style={{ backgroundColor: "#F1F5F9", color: "#475569", border: "1px solid #E2E8F0" }}
                >
                  {cat}
                </span>
              ))}
            </div>

            {/* Search bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search your school materials..."
                className="w-full pl-4 pr-28 md:pr-40 py-3 md:py-4 rounded-full text-sm md:text-base focus:outline-none"
                style={{
                  backgroundColor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  color: "#1E293B",
                }}
              />
              <button
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 md:px-6 py-2 rounded-full font-semibold text-xs md:text-sm flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: "#166534", color: "#FFFFFF", boxShadow: "0 4px 12px rgba(22,101,52,0.3)" }}
              >
                Find Now
                <FiArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PARTNERS MARQUEE ============ */}
      <section className="py-14" style={{ backgroundColor: "#FFFFFF", borderBottom: "1px solid #F1F5F9" }}>
        <div className="max-w-6xl mx-auto px-4 mb-8 text-center">
          <p className="text-sm font-semibold tracking-widest uppercase" style={{ color: "#94A3B8" }}>
            Trusted by our partners
          </p>
        </div>

        {/* Marquee container */}
        <div className="relative overflow-hidden">
          {/* Fade masks */}
          <div
            className="absolute left-0 top-0 h-full w-24 z-10 pointer-events-none"
            style={{ background: "linear-gradient(to right, #FFFFFF, transparent)" }}
          />
          <div
            className="absolute right-0 top-0 h-full w-24 z-10 pointer-events-none"
            style={{ background: "linear-gradient(to left, #FFFFFF, transparent)" }}
          />

          {/* Scrolling track */}
          <div
            className="flex gap-16 items-center"
            style={{
              animation: "marquee 25s linear infinite",
              width: "max-content",
            }}
          >
            {marqueeItems.map((partner, idx) => (
              <div
                key={idx}
                className="flex-shrink-0 h-14 flex items-center justify-center transition-all duration-300"
                style={{ minWidth: "120px" }}
              >
                <Image
                  src={partner.logo}
                  alt={partner.name}
                  width={100}
                  height={48}
                  style={{ objectFit: "contain", maxHeight: "48px", width: "auto" }}
                />
              </div>
            ))}
          </div>
        </div>

        <style jsx>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(calc(-100% / 3)); }
          }
        `}</style>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="py-14 md:py-24" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="max-w-6xl mx-auto px-4" ref={featuresRef}>
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
            <span
              data-card
              className="inline-block text-xs font-bold tracking-widest uppercase mb-3"
              style={{ color: "#16A34A" }}
            >
              WHY myCUIB
            </span>
            <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-3" style={{ color: "#1E293B" }}>
              Everything You Need to Excel at CUIB
            </h2>
            <p className="text-base md:text-lg" style={{ color: "#64748B" }}>
              Access past questions, reference materials, and student guides — all in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                data-card
                className="rounded-2xl p-5 md:p-6 cursor-pointer transition-all duration-200 hover:-translate-y-1"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.10)";
                  (e.currentTarget as HTMLElement).style.borderColor = "#DCFCE7";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
                  (e.currentTarget as HTMLElement).style.borderColor = "#E2E8F0";
                }}
              >
                <div
                  className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center mb-3 md:mb-4"
                  style={{ backgroundColor: f.bg }}
                >
                  <f.icon className="w-5 h-5 md:w-6 md:h-6" style={{ color: f.color }} />
                </div>
                <h3 className="font-bold text-base md:text-lg mb-1.5 tracking-tight" style={{ color: "#1E293B" }}>
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "#475569" }}>
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA BANNER ============ */}
      <section className="py-12 md:py-20" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="max-w-5xl mx-auto px-4">
          <div
            className="rounded-2xl md:rounded-3xl p-8 md:p-16 text-center relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #14532D 0%, #166534 60%, #15803D 100%)" }}
          >
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 space-y-4 md:space-y-6">
              <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight">
                Ready to make university life easier?
              </h2>
              <p className="text-white/85 text-sm md:text-lg max-w-xl mx-auto">
                Join thousands of CUIB students already using myCUIB to stay ahead.
              </p>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 bg-white text-sm md:text-base font-semibold px-6 md:px-8 py-3 md:py-3.5 rounded-full transition-all duration-200 hover:shadow-2xl hover:-translate-y-0.5 cursor-pointer"
                style={{ color: "#166534", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}
              >
                Create your free account
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PREMIUM FOOTER ============ */}
      <footer style={{ backgroundColor: "#166534" }}>
        {/* Top footer */}
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-16">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-10">
            {/* Brand column */}
            <div className="col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-white text-sm"
                  style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                >
                  K
                </div>
                <span className="font-bold text-white text-base tracking-tight">myCUIB</span>
              </div>
              <p className="text-xs md:text-sm leading-relaxed mb-4" style={{ color: "rgba(255,255,255,0.7)" }}>
                The centralized digital platform for CUIB students. Access past questions, guides, and academic resources in one place.
              </p>
              <div className="space-y-2 text-xs md:text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
                <div className="flex items-center gap-2">
                  <FiMapPin className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#86efac" }} />
                  <span>Catholic University Institute of Buea, Cameroon</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiMail className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#86efac" }} />
                  <span>hello@komot.online</span>
                </div>
              </div>
            </div>

            {/* Link columns */}
            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title}>
                <h4 className="font-semibold text-xs uppercase tracking-widest mb-4" style={{ color: "rgba(255,255,255,0.5)", letterSpacing: "0.1em" }}>
                  {title}
                </h4>
                <ul className="space-y-2.5">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        target={(link as any).target}
                        className="text-xs md:text-sm transition-colors duration-200 hover:text-white"
                        style={{ color: "rgba(255,255,255,0.65)" }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t" style={{ borderColor: "rgba(255,255,255,0.15)" }} />

        {/* Bottom bar */}
        <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col md:flex-row items-center justify-between gap-2 text-center">
          <p className="text-xs md:text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
            © {new Date().getFullYear()} CUIB IT Club. All rights reserved.
          </p>
          <p className="text-xs md:text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
            Make university life easier. 🎓
          </p>
        </div>
      </footer>
    </div>
  );
}
