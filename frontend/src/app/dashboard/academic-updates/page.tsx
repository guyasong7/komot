"use client";

import { useEffect, useState, useRef } from "react";
import { FiCalendar, FiClock, FiAlertCircle } from "react-icons/fi";
import { announcementsApi } from "@/lib/api/endpoints";
import type { Announcement } from "@/types/api";
import { toast } from "sonner";
import { useStaggerIn } from "@/lib/animations";

export default function AcademicUpdatesPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useStaggerIn(headerRef, "[data-animate]", { delay: 0.05, stagger: 0.08 });
  useStaggerIn(listRef, "[data-card]", { delay: 0.2, stagger: 0.05 });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      let allAnnouncements: Announcement[] = [];
      let currentPage = 1;
      let hasNextPage = true;

      while (hasNextPage) {
        const response = await announcementsApi.listAnnouncements({ page: currentPage });
        allAnnouncements = [...allAnnouncements, ...response.results];

        if (response.next) {
          currentPage++;
        } else {
          hasNextPage = false;
        }
      }

      setAnnouncements(allAnnouncements);
    } catch (error) {
      console.error("Failed to load announcements:", error);
      toast.error("Failed to load academic updates");
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (isPinned: boolean) => {
    if (isPinned) {
      return { bg: "#FEF2F2", border: "#FECACA", text: "#991B1B", label: "Pinned" };
    }
    return { bg: "#F0F9FF", border: "#BAE6FD", text: "#075985", label: "Notice" };
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="animate-pulse space-y-4 max-w-5xl mx-auto">
          <div className="h-10 rounded-xl w-64" style={{ backgroundColor: "#E2E8F0" }} />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 rounded-2xl" style={{ backgroundColor: "#E2E8F0" }} />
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
        <div className="max-w-5xl mx-auto px-6 md:px-8 py-6" ref={headerRef}>
          <div data-animate>
            <h1
              className="text-2xl md:text-3xl font-extrabold tracking-tight"
              style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
            >
              Academic Updates
            </h1>
            <p className="text-sm mt-1" style={{ color: "#64748B" }}>
              Timetables, announcements, and important dates
            </p>
          </div>
        </div>
      </div>

      {/* Announcements */}
      <div className="max-w-5xl mx-auto px-6 md:px-8 py-8" ref={listRef}>
        {announcements.length === 0 ? (
          <div className="text-center py-16">
            <FiCalendar className="w-16 h-16 mx-auto mb-4" style={{ color: "#CBD5E1" }} />
            <h3 className="text-lg font-bold mb-2" style={{ color: "#475569" }}>
              No updates yet
            </h3>
            <p className="text-sm" style={{ color: "#64748B" }}>
              Academic announcements will appear here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => {
              const priorityStyle = getPriorityColor(announcement.is_pinned);

              return (
                <div
                  key={announcement.id}
                  data-card
                  className="rounded-2xl p-6 border"
                  style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className="text-xs font-bold tracking-wider uppercase px-2.5 py-1 rounded-lg"
                          style={{
                            backgroundColor: priorityStyle.bg,
                            color: priorityStyle.text,
                            border: `1px solid ${priorityStyle.border}`,
                          }}
                        >
                          {priorityStyle.label}
                        </span>
                        {announcement.category_name && (
                          <span className="text-xs" style={{ color: "#94A3B8" }}>
                            {announcement.category_name}
                          </span>
                        )}
                      </div>
                      <h3
                        className="font-bold text-lg leading-tight"
                        style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
                      >
                        {announcement.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed mb-4" style={{ color: "#475569" }}>
                    {announcement.body}
                  </p>

                  <div className="flex items-center gap-4 text-xs" style={{ color: "#64748B" }}>
                    <div className="flex items-center gap-1.5">
                      <FiClock className="w-3.5 h-3.5" />
                      <span>
                        {announcement.published_at
                          ? new Date(announcement.published_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Recent"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
