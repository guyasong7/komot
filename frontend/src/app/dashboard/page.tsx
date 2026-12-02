"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  FiSearch,
  FiBell,
  FiBook,
  FiFileText,
  FiCalendar,
  FiDownload,
  FiEye,
  FiArrowRight,
  FiBookOpen,
  FiMonitor,
  FiMapPin,
  FiUpload,
  FiAlertCircle,
  FiTrendingUp,
} from "react-icons/fi";
import { questionBankApi } from "@/lib/api/endpoints";
import type { DashboardStats } from "@/types/api";
import { toast } from "sonner";
import { useStaggerIn, useCardRevealOnScroll, useCardHover } from "@/lib/animations";

export default function DashboardOverview() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const headerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const resourcesRef = useRef<HTMLDivElement>(null);

  const loaded = !loading && !!data;

  useStaggerIn(headerRef, "[data-animate]", { delay: 0.05, stagger: 0.06, deps: [loaded] });
  useStaggerIn(heroRef, "[data-animate]", { delay: 0.2, stagger: 0.1, deps: [loaded] });
  useStaggerIn(actionsRef, "[data-animate]", { delay: 0.35, stagger: 0.08, deps: [loaded] });
  useCardRevealOnScroll(resourcesRef, "[data-card]");

  const cardHover = useCardHover(4);

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await questionBankApi.getDashboardStats();
      setData(response);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className="min-h-screen p-6 md:p-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="animate-pulse space-y-6 max-w-7xl mx-auto">
          <div className="h-10 rounded-xl w-48" style={{ backgroundColor: "#E2E8F0" }} />
          <div className="h-48 rounded-2xl" style={{ backgroundColor: "#E2E8F0" }} />
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-32 rounded-2xl" style={{ backgroundColor: "#E2E8F0" }} />)}
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-56 rounded-2xl" style={{ backgroundColor: "#E2E8F0" }} />)}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen p-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="max-w-md mx-auto mt-16 p-6 rounded-2xl border" style={{ backgroundColor: "#FEF2F2", borderColor: "#FECACA" }}>
          <FiAlertCircle className="w-8 h-8 mb-3" style={{ color: "#DC2626" }} />
          <h3 className="font-bold text-lg mb-1" style={{ color: "#991B1B", fontFamily: "var(--font-jakarta)" }}>Failed to load dashboard</h3>
          <p className="text-sm" style={{ color: "#B91C1C" }}>Please refresh the page.</p>
        </div>
      </div>
    );
  }

  const quickActions = [
    {
      title: "Past Questions",
      subtitle: `${data.total_papers} papers`,
      icon: FiBook,
      href: "/dashboard/past-questions",
      color: "#166534",
      bg: "#F0FDF4",
      border: "#DCFCE7",
    },
    {
      title: "Student Guides",
      subtitle: "Step-by-step help",
      icon: FiBookOpen,
      href: "/dashboard/guides",
      color: "#16A34A",
      bg: "#F0FDF4",
      border: "#BBF7D0",
    },
    {
      title: "Academic Updates",
      subtitle: "Timetables & news",
      icon: FiCalendar,
      href: "/dashboard/academic-updates",
      color: "#D97706",
      bg: "#FFFBEB",
      border: "#FDE68A",
    },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F8FAFC" }}>

      {/* ── Top bar ── */}
      <div
        className="sticky top-0 z-20 border-b"
        style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}
        ref={headerRef}
      >
        <div className="flex items-center gap-4 px-6 md:px-8 py-3.5">
          {/* Search */}
          <div className="flex-1 max-w-xl" data-animate>
            <div className="relative">
              <FiSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: "#94A3B8" }}
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder="Search resources…"
                aria-label="Search resources"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm transition-all duration-200"
                style={{
                  backgroundColor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  color: "#1E293B",
                  outline: "none",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#166534";
                  e.currentTarget.style.boxShadow = "0 0 0 3px rgba(22,101,52,0.08)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#E2E8F0";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto" data-animate>
            {/* Upload button */}
            <Link
              href="/dashboard/past-questions"
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer hover:brightness-110"
              style={{
                backgroundColor: "#166534",
                color: "#FFFFFF",
                boxShadow: "0 4px 14px rgba(22,101,52,0.25)",
              }}
            >
              <FiUpload className="w-4 h-4" aria-hidden="true" />
              Upload Paper
            </Link>

            {/* Bell */}
            <button
              className="relative p-2.5 rounded-xl transition-colors duration-200 cursor-pointer"
              style={{ color: "#64748B" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#F1F5F9"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
              aria-label="Notifications"
            >
              <FiBell className="w-5 h-5" />
            </button>

            {/* Avatar */}
            <Link href="/dashboard/profile" className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                style={{ backgroundColor: "#166534" }}
                aria-hidden="true"
              >
                {data.student.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold leading-tight" style={{ color: "#1E293B" }}>
                  {data.student.name}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-8 space-y-8">

        {/* ── Hero banner ── */}
        <div
          className="rounded-2xl p-7 md:p-9 relative overflow-hidden"
          ref={heroRef}
          style={{
            background: "linear-gradient(135deg, #14532D 0%, #166534 55%, #15803D 100%)",
            boxShadow: "0 8px 32px rgba(20,83,45,0.18)",
          }}
        >
          {/* Pattern */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
            aria-hidden="true"
          />
          {/* Glow */}
          <div
            className="absolute -right-16 -top-16 w-72 h-72 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(circle, rgba(22,163,74,0.2), transparent 65%)" }}
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-1">
            <p
              className="text-xs font-bold tracking-widest uppercase mb-3"
              style={{ color: "rgba(220,252,231,0.8)", letterSpacing: "0.12em" }}
              data-animate
            >
              DASHBOARD
            </p>
            <h1
              className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight mb-3"
              style={{ fontFamily: "var(--font-jakarta)" }}
              data-animate
            >
              Welcome back, {data.student.name.split(" ")[0]}!
            </h1>
            <p className="text-white/85 text-base leading-relaxed mb-6" data-animate>
              Make university life easier with myCUIB.
            </p>

            <div className="flex flex-wrap gap-3" data-animate>
              {data.student.school && data.student.school !== "Not Set" && (
                <div
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium"
                  style={{ backgroundColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.9)" }}
                >
                  <FiMapPin className="w-4 h-4" aria-hidden="true" />
                  {data.student.school}
                </div>
              )}
              {data.student.programme && data.student.level &&
               data.student.programme !== "Not Set" && data.student.level !== "Not Set" && (
                <div
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium"
                  style={{ backgroundColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.9)" }}
                >
                  <FiMonitor className="w-4 h-4" aria-hidden="true" />
                  {data.student.programme} &bull; {data.student.level}
                </div>
              )}
              {(!data.student.school || data.student.school === "Not Set" ||
                !data.student.programme || data.student.programme === "Not Set") && (
                <Link
                  href="/dashboard/profile"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold hover:brightness-110 transition-all"
                  style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "#FFFFFF" }}
                >
                  <FiAlertCircle className="w-4 h-4" aria-hidden="true" />
                  Complete your profile
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* ── Quick action cards ── */}
        <div ref={actionsRef}>
          <h2
            className="text-lg font-bold tracking-tight mb-4"
            style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            data-animate
          >
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                data-animate
                {...cardHover}
                className="rounded-2xl p-5 border flex flex-col gap-3 cursor-pointer transition-all duration-200"
                style={{
                  backgroundColor: action.bg,
                  borderColor: action.border,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                }}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                  >
                    <action.icon className="w-5 h-5" style={{ color: action.color }} aria-hidden="true" />
                  </div>
                  <FiArrowRight className="w-5 h-5" style={{ color: action.color, opacity: 0.6 }} aria-hidden="true" />
                </div>
                <div>
                  <h3
                    className="font-bold text-base tracking-tight mb-1"
                    style={{ color: action.color, fontFamily: "var(--font-jakarta)" }}
                  >
                    {action.title}
                  </h3>
                  <p className="text-xs" style={{ color: action.color, opacity: 0.75 }}>
                    {action.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Recent Papers ── */}
        {data.recent_papers && data.recent_papers.length > 0 && (
          <div ref={resourcesRef}>
            <div className="flex items-center justify-between mb-4">
              <h2
                className="text-lg font-bold tracking-tight"
                style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
              >
                Recent Papers
              </h2>
              <Link
                href="/dashboard/past-questions"
                className="text-sm font-medium flex items-center gap-1 transition-colors"
                style={{ color: "#166534" }}
              >
                View all
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.recent_papers.slice(0, 6).map((paper) => (
                <div
                  key={paper.id}
                  data-card
                  className="rounded-2xl p-4 border transition-all duration-200"
                  style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className="text-xs font-bold tracking-wider uppercase mb-1" style={{ color: "#16A34A" }}>
                        {paper.code}
                      </p>
                      <h4 className="font-semibold text-sm leading-tight line-clamp-2" style={{ color: "#1E293B" }}>
                        {paper.title}
                      </h4>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs mb-3" style={{ color: "#64748B" }}>
                    <span>{paper.year}</span>
                    <span>•</span>
                    <span>{paper.school}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                      style={{ backgroundColor: "#F0FDF4", color: "#166534" }}
                    >
                      <FiEye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <button
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                      style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
                    >
                      <FiDownload className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
