"use client";

import { useState, useRef } from "react";
import { FiUser, FiLock, FiBell, FiGlobe, FiShield } from "react-icons/fi";
import { useStaggerIn } from "@/lib/animations";

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("profile");

  const headerRef = useRef<HTMLDivElement>(null);
  useStaggerIn(headerRef, "[data-animate]", { delay: 0.05, stagger: 0.08 });

  const sections = [
    { id: "profile", label: "Profile", icon: FiUser },
    { id: "security", label: "Security", icon: FiLock },
    { id: "notifications", label: "Notifications", icon: FiBell },
    { id: "preferences", label: "Preferences", icon: FiGlobe },
    { id: "privacy", label: "Privacy", icon: FiShield },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F8FAFC" }}>
      {/* Header */}
      <div className="border-b" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-6" ref={headerRef}>
          <div data-animate>
            <h1
              className="text-2xl md:text-3xl font-extrabold tracking-tight"
              style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            >
              Settings
            </h1>
            <p className="text-sm mt-1" style={{ color: "#64748B" }}>
              Manage your account and preferences
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl border p-2" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
              <nav className="space-y-1">
                {sections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;

                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                      style={{
                        backgroundColor: isActive ? "#F0FDF4" : "transparent",
                        color: isActive ? "#166534" : "#64748B",
                      }}
                    >
                      <Icon className="w-4 h-4" />
                      {section.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border p-6" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
              <h2 className="text-xl font-bold mb-4" style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}>
                {sections.find((s) => s.id === activeSection)?.label}
              </h2>
              <p className="text-sm" style={{ color: "#64748B" }}>
                Settings configuration for {sections.find((s) => s.id === activeSection)?.label.toLowerCase()} will be available soon.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
