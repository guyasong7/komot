"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { FiMenu, FiX } from "react-icons/fi";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F8FAFC" }}>
      {/* Desktop sidebar — always visible ≥ lg */}
      <div className="hidden lg:block">
        <Sidebar onCollapseChange={setSidebarCollapsed} />
      </div>

      {/* Mobile sidebar drawer */}
      {mobileSidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 lg:hidden"
            style={{ backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(2px)" }}
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed left-0 top-0 h-screen z-50 lg:hidden">
            <Sidebar />
          </div>
        </>
      )}

      {/* Mobile top bar */}
      <div
        className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b"
        style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#166534" }}
          >
            <span className="font-extrabold text-sm text-white" style={{ fontFamily: "var(--font-jakarta)" }}>
              M
            </span>
          </div>
          <span className="font-extrabold text-base tracking-tight" style={{ color: "#166534", fontFamily: "var(--font-jakarta)" }}>
            myCUIB
          </span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen((v) => !v)}
          className="p-2 rounded-lg transition-colors duration-200 cursor-pointer"
          style={{ color: "#475569" }}
          aria-label={mobileSidebarOpen ? "Close navigation" : "Open navigation"}
        >
          {mobileSidebarOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>
      </div>

      {/* Main content — margin tracks sidebar width */}
      <main
        className="transition-all duration-300"
        style={{
          marginLeft: 0,
        }}
      >
        <style>{`
          @media (min-width: 1024px) {
            main { margin-left: ${sidebarCollapsed ? "72px" : "256px"}; }
          }
        `}</style>
        {children}
      </main>
    </div>
  );
}
