"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { FiBook, FiSearch, FiArrowRight, FiCheck } from "react-icons/fi";
import { guidesApi } from "@/lib/api/endpoints";
import type { StudentGuide } from "@/types/api";
import { toast } from "sonner";
import { useStaggerIn } from "@/lib/animations";

export default function StudentGuidesPage() {
  const [guides, setGuides] = useState<StudentGuide[]>([]);
  const [loading, setLoading] = useState(true);

  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useStaggerIn(headerRef, "[data-animate]", { delay: 0.05, stagger: 0.08 });
  useStaggerIn(listRef, "[data-card]", { delay: 0.2, stagger: 0.05 });

  useEffect(() => {
    fetchGuides();
  }, []);

  const fetchGuides = async () => {
    try {
      let allGuides: StudentGuide[] = [];
      let currentPage = 1;
      let hasNextPage = true;

      while (hasNextPage) {
        const response = await guidesApi.listGuides({ page: currentPage });
        allGuides = [...allGuides, ...response.results];

        if (response.next) {
          currentPage++;
        } else {
          hasNextPage = false;
        }
      }

      setGuides(allGuides);
    } catch (error) {
      console.error("Failed to load guides:", error);
      toast.error("Failed to load student guides");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="animate-pulse space-y-4 max-w-6xl mx-auto">
          <div className="h-10 rounded-xl w-64" style={{ backgroundColor: "#E2E8F0" }} />
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-24 rounded-2xl" style={{ backgroundColor: "#E2E8F0" }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F8FAFC" }}>
      {/* Header */}
      <div className="border-b" style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}>
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-6" ref={headerRef}>
          <div className="mb-4" data-animate>
            <h1
              className="text-2xl md:text-3xl font-extrabold tracking-tight"
              style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            >
              Student Guides
            </h1>
            <p className="text-sm mt-1" style={{ color: "#64748B" }}>
              Step-by-step help for CUIB systems and processes
            </p>
          </div>

          {/* Search */}
          <div className="relative" data-animate>
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#94A3B8" }} />
            <input
              type="search"
              placeholder="Search guides..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
              style={{
                backgroundColor: "#F8FAFC",
                border: "1px solid #E2E8F0",
                color: "#1E293B",
                outline: "none",
              }}
            />
          </div>
        </div>
      </div>

      {/* Guides List */}
      <div className="max-w-6xl mx-auto px-6 md:px-8 py-8" ref={listRef}>
        {guides.length === 0 ? (
          <div className="text-center py-16">
            <FiBook className="w-16 h-16 mx-auto mb-4" style={{ color: "#CBD5E1" }} />
            <h3 className="text-lg font-bold mb-2" style={{ color: "#475569" }}>
              No guides available yet
            </h3>
            <p className="text-sm" style={{ color: "#64748B" }}>
              Guides will be published soon
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {guides.map((guide) => (
              <Link
                key={guide.id}
                href={`/dashboard/guides/${guide.slug}`}
                data-card
                className="block rounded-2xl p-5 border transition-all duration-200 hover:shadow-md hover:border-green-700 group"
                style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: "#F0FDF4" }}
                      >
                        <FiBook className="w-5 h-5" style={{ color: "#166534" }} />
                      </div>
                      <div className="flex-1">
                        <h3
                          className="font-bold text-base leading-tight mb-1"
                          style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
                        >
                          {guide.title}
                        </h3>
                        <p className="text-xs" style={{ color: "#16A34A" }}>
                          {guide.category_name || "General"}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: "#64748B" }}>
                      {guide.short_description}
                    </p>
                  </div>
                  <FiArrowRight
                    className="w-5 h-5 flex-shrink-0 transition-transform group-hover:translate-x-1"
                    style={{ color: "#94A3B8" }}
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
