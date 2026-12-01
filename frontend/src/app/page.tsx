"use client";

import { useRef } from "react";
import Link from "next/link";
import { FiArrowRight, FiUsers, FiBookOpen, FiFileText, FiCalendar, FiZap, FiCheckCircle } from "react-icons/fi";
import Navigation from "@/components/Navigation";
import {
  useStaggerIn,
  useHeroTextSequence,
  useSlideUp,
  heroBackgroundPatterns,
  useCardRevealOnScroll,
  useCardHover,
} from "@/lib/animations";

export default function HomePage() {
  const heroContentRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const searchCardRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useStaggerIn(heroContentRef, "[data-animate]");
  useHeroTextSequence(headlineRef);
  useSlideUp(searchCardRef, { delay: 0.8, duration: 0.9, distance: 100 });
  useCardRevealOnScroll(featuresRef, "[data-card]");
  useStaggerIn(ctaRef, "[data-animate]", { delay: 0.1 });

  const hover = useCardHover(4);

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

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFFFF" }}>
      {/* ============ HERO ============ */}
      <section
        className="relative min-h-screen flex flex-col overflow-hidden"
        style={{
          background: "linear-gradient(160deg, #14532D 0%, #166534 45%, #15803D 100%)",
        }}
      >
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-[0.35]" aria-hidden="true">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: heroBackgroundPatterns.dots,
              backgroundSize: "32px 32px",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: heroBackgroundPatterns.grid,
              backgroundSize: "64px 64px",
            }}
          />
        </div>

        {/* Soft glow accents */}
        <div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(22,163,74,0.25), transparent 65%)" }}
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-48 -left-32 w-[460px] h-[460px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(217,119,6,0.12), transparent 65%)" }}
          aria-hidden="true"
        />

        <Navigation />

        {/* Hero Content */}
        <div
          className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-24"
          ref={heroContentRef}
        >
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Eyebrow badge */}
            <div data-animate>
              <span
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase"
                style={{ backgroundColor: "rgba(255,255,255,0.12)", color: "#DCFCE7", letterSpacing: "0.1em" }}
              >
                <FiCheckCircle className="w-3.5 h-3.5" />
                Powered by CUIB IT Club
              </span>
            </div>

            {/* Headline — words animate in sequence */}
            <h1
              ref={headlineRef}
              className="text-5xl md:text-7xl font-extrabold text-white leading-[1.1] tracking-tight"
              style={{ fontFamily: "var(--font-jakarta)" }}
            >
              <span data-word className="inline-block">Master</span>{" "}
              <span data-word className="inline-block">What</span>{" "}
              <span data-word className="inline-block">Works</span>{" "}
              <span data-word className="inline-block">in</span>{" "}
              <span
                data-word
                className="inline-block bg-white/15 backdrop-blur-sm px-5 py-1.5 rounded-2xl border border-white/20"
              >
                Schools.
              </span>
            </h1>

            {/* Subtext */}
            <p data-animate className="text-white/90 text-lg md:text-xl max-w-2xl mx-auto">
              Your ultimate companion on the road to a{" "}
              <Link
                href="#explore"
                className="underline decoration-2 underline-offset-4 hover:text-white transition-colors"
                style={{ textDecorationColor: "#D97706" }}
              >
                5.0 CGPA.
              </Link>
            </p>

            {/* CTA Buttons */}
            <div data-animate className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link
                href="#explore"
                className="inline-flex items-center gap-2 bg-white px-8 py-3.5 rounded-full font-semibold text-base transition-all duration-200 cursor-pointer hover:shadow-2xl hover:-translate-y-0.5"
                style={{ color: "#166534", boxShadow: "0 10px 30px rgba(0,0,0,0.18)" }}
              >
                <FiBookOpen className="w-5 h-5" />
                Explore Courses
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 text-white px-8 py-3.5 rounded-full font-semibold text-base transition-all duration-200 cursor-pointer hover:shadow-2xl hover:-translate-y-0.5 hover:brightness-110"
                style={{ backgroundColor: "#16A34A", boxShadow: "0 10px 30px rgba(22,163,74,0.35)" }}
              >
                Start Learning Free
                <FiArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Search Card */}
        <div className="relative z-10 px-4 pb-14" ref={searchCardRef}>
          <div
            className="max-w-3xl mx-auto rounded-3xl p-6 md:p-8 -mb-14"
            style={{
              backgroundColor: "#FFFFFF",
              boxShadow: "0 24px 70px rgba(20,83,45,0.28), 0 6px 20px rgba(0,0,0,0.08)",
            }}
          >
            {/* Community Badge */}
            <div className="flex items-center gap-2 text-sm mb-6">
              <FiUsers className="w-5 h-5" style={{ color: "#166534" }} />
              <span className="font-medium tracking-wide" style={{ color: "#475569" }}>
                COMMUNITY
              </span>
              <span className="font-bold" style={{ color: "#166534" }}>
                25k+ Active
              </span>
            </div>

            {/* Category pills */}
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 mb-4">
                {["Exam Prep", "University", "Guides"].map((cat) => (
                  <button
                    key={cat}
                    className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer"
                    style={{ backgroundColor: "#F1F5F9", color: "#475569" }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.backgroundColor = "#DCFCE7";
                      (e.currentTarget as HTMLElement).style.color = "#166534";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.backgroundColor = "#F1F5F9";
                      (e.currentTarget as HTMLElement).style.color = "#475569";
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search bar */}
              <form
                className="flex flex-col sm:flex-row gap-3"
                onSubmit={(e) => e.preventDefault()}
              >
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Search your school materials..."
                    aria-label="Search materials"
                    className="w-full px-6 py-4 rounded-2xl text-base focus:outline-none focus:ring-2 focus:ring-offset-0"
                    style={{
                      backgroundColor: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                      color: "#1E293B",
                    }}
                  />
                </div>
                <button
                  type="submit"
                  className="px-8 py-4 rounded-2xl font-semibold text-base flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-200 cursor-pointer hover:brightness-110"
                  style={{
                    backgroundColor: "#166534",
                    color: "#FFFFFF",
                    boxShadow: "0 6px 20px rgba(22,101,52,0.30)",
                  }}
                >
                  Find Now
                  <FiArrowRight className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="pt-32 pb-24" style={{ backgroundColor: "#F8FAFC" }} ref={featuresRef}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span
              className="inline-block text-xs font-bold tracking-widest uppercase mb-3"
              style={{ color: "#16A34A", letterSpacing: "0.12em" }}
            >
              WHY KOMOT
            </span>
            <h2
              className="text-3xl md:text-4xl font-bold tracking-tight mb-4"
              style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            >
              Everything You Need to Excel at CUIB
            </h2>
            <p className="text-lg" style={{ color: "#64748B" }}>
              Access past questions, reference materials, student guides, and document
              scanning — all in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                data-card
                {...hover}
                className="rounded-2xl p-6 cursor-pointer"
                style={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: f.bg }}
                >
                  <f.icon className="w-6 h-6" style={{ color: f.color }} />
                </div>
                <h3
                  className="font-bold text-lg mb-2 tracking-tight"
                  style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
                >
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

      {/* ============ CTA ============ */}
      <section className="py-20" style={{ backgroundColor: "#FFFFFF" }} ref={ctaRef}>
        <div className="max-w-5xl mx-auto px-4">
          <div
            className="rounded-3xl p-10 md:p-16 text-center relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #14532D 0%, #166534 60%, #15803D 100%)",
            }}
          >
            <div
              className="absolute inset-0 opacity-20"
              style={{ backgroundImage: heroBackgroundPatterns.dots, backgroundSize: "24px 24px" }}
              aria-hidden="true"
            />
            <div className="relative z-10 space-y-6" data-animate>
              <h2
                className="text-3xl md:text-4xl font-extrabold text-white tracking-tight"
                style={{ fontFamily: "var(--font-jakarta)" }}
              >
                Ready to make university life easier?
              </h2>
              <p className="text-white/85 text-lg max-w-xl mx-auto">
                Join thousands of CUIB students already using KOMOT to stay ahead.
              </p>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 bg-white text-base font-semibold px-8 py-3.5 rounded-full transition-all duration-200 cursor-pointer hover:shadow-2xl hover:-translate-y-0.5"
                style={{ color: "#166534", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}
              >
                Create your free account
                <FiArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#166534" }}
            >
              <span
                className="text-white font-bold text-sm"
                style={{ fontFamily: "var(--font-jakarta)" }}
              >
                K
              </span>
            </div>
            <span
              className="font-bold tracking-tight"
              style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            >
              KOMOT
            </span>
          </div>
          <p className="text-sm" style={{ color: "#64748B" }}>
            © {new Date().getFullYear()} CUIB IT Club. Make university life easier.
          </p>
        </div>
      </footer>
    </div>
  );
}
