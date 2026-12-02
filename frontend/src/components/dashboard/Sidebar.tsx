"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  FiHome,
  FiFileText,
  FiBook,
  FiBell,
  FiUser,
  FiSettings,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { useSlideInLeft, heroBackgroundPatterns } from "@/lib/animations";
import { apiClient } from "@/lib/api/client";

const menuItems = [
  { icon: FiHome,     label: "Overview",         href: "/dashboard" },
  { icon: FiFileText, label: "Past Questions",    href: "/dashboard/past-questions" },
  { icon: FiBook,     label: "Student Guides",    href: "/dashboard/guides" },
  { icon: FiBell,     label: "Academic Updates",  href: "/dashboard/academic-updates" },
  { icon: FiUser,     label: "My Profile",        href: "/dashboard/profile" },
  { icon: FiSettings, label: "Settings",          href: "/dashboard/settings" },
];

interface SidebarProps {
  onCollapseChange?: (collapsed: boolean) => void;
}

export default function Sidebar({ onCollapseChange }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const sidebarRef = useRef<HTMLElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useSlideInLeft(sidebarRef, { delay: 0.05, duration: 0.65 });

  const handleLogout = () => {
    apiClient.clearTokens();
    router.push("/auth/login");
  };

  const w = collapsed ? "72px" : "256px";

  return (
    <aside
      ref={sidebarRef}
      className="fixed left-0 top-0 h-screen flex flex-col z-30 transition-all duration-300"
      style={{
        width: w,
        background: "linear-gradient(180deg, #14532D 0%, #166534 60%, #15803D 100%)",
        boxShadow: "4px 0 24px rgba(20,83,45,0.18)",
      }}
      aria-label="Main navigation"
    >
      {/* Subtle pattern overlay */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ backgroundImage: heroBackgroundPatterns.dots, backgroundSize: "24px 24px" }}
        aria-hidden="true"
      />

      {/* Logo */}
      <div
        className="relative z-10 flex items-center px-4 border-b overflow-hidden"
        style={{ borderColor: "rgba(255,255,255,0.08)", height: "68px", minHeight: "68px" }}
      >
        <Link
          href="/dashboard"
          className="flex items-center gap-3 flex-shrink-0 min-w-0"
          aria-label="myCUIB home"
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}
          >
            <span
              className="font-extrabold text-base text-white"
              style={{ fontFamily: "var(--font-jakarta)" }}
            >
              M
            </span>
          </div>
          {!collapsed && (
            <span
              className="font-extrabold text-lg text-white tracking-tight whitespace-nowrap"
              style={{ fontFamily: "var(--font-jakarta)" }}
            >
              myCUIB
            </span>
          )}
        </Link>

        {/* Collapse toggle */}
        <button
          onClick={() => {
            const next = !collapsed;
            setCollapsed(next);
            onCollapseChange?.(next);
          }}
          className="ml-auto flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-colors duration-200 cursor-pointer"
          style={{ backgroundColor: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.18)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.08)"; }}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex-1 overflow-y-auto py-4 px-2" role="navigation">
        <ul className="space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className="flex items-center gap-3 rounded-xl transition-all duration-200 cursor-pointer group relative"
                  style={{
                    padding: collapsed ? "10px 10px" : "10px 14px",
                    backgroundColor: isActive ? "rgba(255,255,255,0.18)" : "transparent",
                    color: isActive ? "#FFFFFF" : "rgba(255,255,255,0.72)",
                    justifyContent: collapsed ? "center" : "flex-start",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.10)";
                      (e.currentTarget as HTMLElement).style.color = "#FFFFFF";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                      (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.72)";
                    }
                  }}
                  aria-current={isActive ? "page" : undefined}
                >
                  {/* Active pill indicator */}
                  {isActive && (
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full"
                      style={{ height: "60%", backgroundColor: "#DCFCE7" }}
                      aria-hidden="true"
                    />
                  )}

                  <Icon
                    className="flex-shrink-0"
                    style={{ width: "18px", height: "18px" }}
                    aria-hidden="true"
                  />
                  {!collapsed && (
                    <span
                      className="text-sm font-medium whitespace-nowrap"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      {item.label}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom: CUIB badge + Logout */}
      <div
        className="relative z-10 p-3 border-t"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        {/* CUIB badge */}
        {!collapsed && (
          <div
            className="mb-3 px-3 py-2.5 rounded-xl"
            style={{ backgroundColor: "rgba(255,255,255,0.07)" }}
          >
            <p
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: "rgba(255,255,255,0.45)", letterSpacing: "0.1em" }}
            >
              Institution
            </p>
            <p
              className="text-xs font-semibold mt-0.5 text-white/80 truncate"
            >
              CUIB
            </p>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full rounded-xl transition-all duration-200 cursor-pointer"
          style={{
            padding: collapsed ? "10px 10px" : "10px 14px",
            color: "rgba(255,255,255,0.65)",
            justifyContent: collapsed ? "center" : "flex-start",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(220,38,38,0.15)";
            (e.currentTarget as HTMLElement).style.color = "#FCA5A5";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
            (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.65)";
          }}
          title={collapsed ? "Logout" : undefined}
          aria-label="Logout"
        >
          <FiLogOut style={{ width: "18px", height: "18px", flexShrink: 0 }} aria-hidden="true" />
          {!collapsed && (
            <span className="text-sm font-medium">Logout</span>
          )}
        </button>
      </div>
    </aside>
  );
}
