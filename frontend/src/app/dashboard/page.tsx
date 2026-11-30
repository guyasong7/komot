"use client";

import { useEffect, useState } from "react";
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
  FiZap,
  FiUpload,
  FiX,
  FiAlertCircle,
  FiCheckCircle
} from "react-icons/fi";
import { questionBankApi } from "@/lib/api/endpoints";
import { toast } from "sonner";

interface DashboardData {
  total_papers: number;
  recent_papers: Array<{
    id: string;
    code: string;
    title: string;
    year: string;
    school: string;
    downloads: number;
    preview_url: string | null;
    s3_key: string | null;
  }>;
  popular_papers: Array<{
    id: string;
    code: string;
    title: string;
    downloads: number;
  }>;
  student: {
    matricule: string;
    name: string;
    school: string;
    programme: string;
    level: string;
  };
}

export default function DashboardOverview() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [checkingPaper, setCheckingPaper] = useState(false);
  const [paperCheckResult, setPaperCheckResult] = useState<any>(null);
  const [uploadForm, setUploadForm] = useState({
    course_code: "",
    year: "",
    semester: ""
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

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

  const checkIfPaperExists = async () => {
    if (!uploadForm.course_code.trim()) {
      toast.error("Please enter a course code");
      return;
    }

    setCheckingPaper(true);
    setPaperCheckResult(null);

    try {
      const response = await fetch("http://3.80.78.2/api/question-bank/check-exists/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("access_token")}`
        },
        body: JSON.stringify(uploadForm)
      });

      const result = await response.json();
      setPaperCheckResult(result);

      if (result.exists) {
        toast.warning(`Found ${result.count} similar paper(s)`);
      } else {
        toast.success("No similar papers found. You can proceed!");
      }
    } catch (error) {
      console.error("Failed to check paper:", error);
      toast.error("Failed to check if paper exists");
    } finally {
      setCheckingPaper(false);
    }
  };

  const handlePaperPreview = (previewUrl: string | null) => {
    if (previewUrl) {
      window.open(previewUrl, '_blank');
    } else {
      toast.error("Preview not available");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-3 gap-4 mt-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen p-8" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="p-6 rounded-xl bg-red-50 border border-red-200">
          <FiAlertCircle className="w-6 h-6 text-red-600 mb-2" />
          <h3 className="font-semibold text-red-900">Failed to Load Dashboard</h3>
          <p className="text-sm text-red-700">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  const quickActions = [
    {
      title: "Explore",
      subtitle: "Past Questions",
      icon: FiBook,
      href: "/dashboard/past-questions",
      color: "#166534",
      bgColor: "rgba(22, 101, 52, 0.1)",
      count: data.total_papers
    },
    {
      title: "Access",
      subtitle: "Student Guides",
      icon: FiBookOpen,
      href: "/dashboard/guides",
      color: "#16A34A",
      bgColor: "rgba(22, 163, 74, 0.1)",
    },
    {
      title: "View Academic",
      subtitle: "Updates",
      icon: FiCalendar,
      href: "/dashboard/academic-updates",
      color: "#D97706",
      bgColor: "rgba(217, 119, 6, 0.1)",
    },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F8FAFC" }}>
      {/* Header */}
      <div
        className="sticky top-0 z-10 px-8 py-4 border-b"
        style={{
          backgroundColor: "#FFFFFF",
          borderColor: "#E2E8F0"
        }}
      >
        <div className="flex items-center justify-between">
          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <FiSearch
                className="absolute left-4 top-1/2 transform -translate-y-1/2"
                style={{ color: "#64748B" }}
              />
              <input
                type="text"
                placeholder="Search for resources..."
                className="w-full pl-12 pr-4 py-3 rounded-lg border transition-colors duration-200"
                style={{
                  backgroundColor: "#F8FAFC",
                  borderColor: "#E2E8F0",
                  color: "#1E293B"
                }}
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4 ml-6">
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 cursor-pointer"
              style={{
                backgroundColor: "#166534",
                color: "#FFFFFF"
              }}
            >
              <FiUpload className="w-4 h-4" />
              Upload Paper
            </button>

            <button
              className="relative p-2 rounded-lg transition-colors duration-200"
              style={{ color: "#64748B" }}
            >
              <FiBell className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-white"
                style={{ backgroundColor: "#166534" }}
              >
                {data.student.name.charAt(0)}
              </div>
              <div className="text-sm">
                <div className="font-semibold" style={{ color: "#1E293B" }}>
                  {data.student.name}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        {/* Hero Banner */}
        <div
          className="rounded-2xl p-8 mb-8 relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(134, 239, 172, 0.3) 0%, rgba(167, 243, 208, 0.3) 100%)",
            minHeight: "200px"
          }}
        >
          <div className="relative z-10">
            <h1 className="text-4xl font-bold mb-2" style={{ color: "#1E293B" }}>
              Welcome back, {data.student.name.split(' ')[0]}!
            </h1>
            <p className="text-lg mb-6" style={{ color: "#64748B" }}>
              Make university life easier with KOMOT.
            </p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/60 backdrop-blur-sm">
                <FiMapPin style={{ color: "#166534" }} />
                <span className="text-sm font-medium" style={{ color: "#1E293B" }}>
                  {data.student.school}
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/60 backdrop-blur-sm">
                <FiMonitor style={{ color: "#166534" }} />
                <span className="text-sm font-medium" style={{ color: "#1E293B" }}>
                  {data.student.programme} • {data.student.level}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {quickActions.map((action, idx) => (
            <Link
              key={idx}
              href={action.href}
              className="p-6 rounded-xl transition-all duration-200 cursor-pointer border"
              style={{
                backgroundColor: action.bgColor,
                borderColor: action.color,
                borderWidth: "1px"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 10px 15px rgba(0, 0, 0, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <action.icon className="w-8 h-8" style={{ color: action.color }} />
                <FiArrowRight className="w-5 h-5" style={{ color: action.color }} />
              </div>
              <div className="font-semibold text-lg mb-1" style={{ color: "#1E293B" }}>
                {action.title}
              </div>
              <div className="text-sm mb-2" style={{ color: "#64748B" }}>
                {action.subtitle}
              </div>
              {action.count !== undefined && (
                <div className="text-sm font-semibold" style={{ color: action.color }}>
                  {action.count} papers available
                </div>
              )}
            </Link>
          ))}
        </div>

        {/* Latest Resources */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FiBook className="w-6 h-6" style={{ color: "#166534" }} />
              <h2 className="text-2xl font-bold" style={{ color: "#1E293B" }}>
                Latest Resources
              </h2>
            </div>
            <Link
              href="/dashboard/past-questions"
              className="text-sm font-medium flex items-center gap-1 cursor-pointer"
              style={{ color: "#166534" }}
            >
              View All <FiArrowRight />
            </Link>
          </div>

          {data.recent_papers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.recent_papers.map((paper) => (
                <div
                  key={paper.id}
                  className="rounded-xl overflow-hidden border cursor-pointer transition-all duration-200"
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E2E8F0"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 10px 20px rgba(0, 0, 0, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  {/* PDF Preview Thumbnail */}
                  <div
                    className="w-full h-32 relative flex items-center justify-center"
                    style={{ backgroundColor: "#F3F4F6" }}
                  >
                    <FiFileText className="w-12 h-12" style={{ color: "#9CA3AF" }} />
                    <div className="absolute top-2 left-2 px-3 py-1 rounded-full text-xs font-medium bg-white shadow-sm">
                      {paper.school}
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold mb-1" style={{ color: "#1E293B" }}>
                      {paper.title}
                    </h3>
                    <p className="text-sm mb-1" style={{ color: "#166534" }}>
                      {paper.code}
                    </p>
                    <p className="text-xs mb-3" style={{ color: "#64748B" }}>
                      {paper.year} • {paper.downloads} downloads
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handlePaperPreview(paper.preview_url)}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                        style={{
                          backgroundColor: "#166534",
                          color: "#FFFFFF"
                        }}
                      >
                        <FiEye className="w-4 h-4" />
                        Preview
                      </button>
                      <button
                        className="px-3 py-2 rounded-lg border transition-colors duration-200"
                        style={{
                          borderColor: "#E2E8F0",
                          color: "#64748B"
                        }}
                      >
                        <FiDownload className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl border" style={{ borderColor: "#E2E8F0" }}>
              <FiBook className="w-12 h-12 mx-auto mb-4" style={{ color: "#9CA3AF" }} />
              <p style={{ color: "#64748B" }}>No papers uploaded yet</p>
            </div>
          )}
        </div>

        {/* Most Downloaded */}
        {data.popular_papers.length > 0 && (
          <div className="bg-white rounded-xl border p-6" style={{ borderColor: "#E2E8F0" }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: "#1E293B" }}>
              Most Downloaded
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.popular_papers.map((paper) => (
                <div
                  key={paper.id}
                  className="p-4 rounded-lg border transition-all duration-200 cursor-pointer"
                  style={{ borderColor: "#E2E8F0" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#166534";
                    e.currentTarget.style.backgroundColor = "rgba(22, 101, 52, 0.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#E2E8F0";
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <div className="font-semibold mb-1" style={{ color: "#166534" }}>
                    {paper.code}
                  </div>
                  <div className="text-sm mb-2" style={{ color: "#1E293B" }}>
                    {paper.title}
                  </div>
                  <div className="text-xs" style={{ color: "#64748B" }}>
                    {paper.downloads} downloads
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div
            className="rounded-xl max-w-md w-full p-6"
            style={{ backgroundColor: "#FFFFFF" }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold" style={{ color: "#1E293B" }}>
                Upload Paper
              </h3>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setPaperCheckResult(null);
                  setUploadForm({ course_code: "", year: "", semester: "" });
                }}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "#1E293B" }}>
                  Course Code *
                </label>
                <input
                  type="text"
                  placeholder="e.g., CS101"
                  value={uploadForm.course_code}
                  onChange={(e) => setUploadForm({ ...uploadForm, course_code: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: "#E2E8F0" }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "#1E293B" }}>
                  Year (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., 2023"
                  value={uploadForm.year}
                  onChange={(e) => setUploadForm({ ...uploadForm, year: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: "#E2E8F0" }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "#1E293B" }}>
                  Semester (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., First"
                  value={uploadForm.semester}
                  onChange={(e) => setUploadForm({ ...uploadForm, semester: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border"
                  style={{ borderColor: "#E2E8F0" }}
                />
              </div>

              {paperCheckResult && (
                <div
                  className="p-4 rounded-lg"
                  style={{
                    backgroundColor: paperCheckResult.exists ? "rgba(217, 119, 6, 0.1)" : "rgba(22, 163, 74, 0.1)",
                    border: `1px solid ${paperCheckResult.exists ? "#D97706" : "#16A34A"}`
                  }}
                >
                  <div className="flex items-start gap-2">
                    {paperCheckResult.exists ? (
                      <FiAlertCircle className="w-5 h-5 mt-0.5" style={{ color: "#D97706" }} />
                    ) : (
                      <FiCheckCircle className="w-5 h-5 mt-0.5" style={{ color: "#16A34A" }} />
                    )}
                    <div>
                      <p className="text-sm font-medium" style={{ color: "#1E293B" }}>
                        {paperCheckResult.message}
                      </p>
                      {paperCheckResult.exists && paperCheckResult.papers.length > 0 && (
                        <ul className="mt-2 text-xs space-y-1" style={{ color: "#64748B" }}>
                          {paperCheckResult.papers.map((p: any) => (
                            <li key={p.id}>• {p.code} - {p.year}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <button
                  onClick={checkIfPaperExists}
                  disabled={checkingPaper}
                  className="flex-1 py-2 px-4 rounded-lg font-medium transition-colors duration-200"
                  style={{
                    backgroundColor: "#F3F4F6",
                    color: "#1E293B"
                  }}
                >
                  {checkingPaper ? "Checking..." : "Check if Exists"}
                </button>
                <button
                  disabled={!paperCheckResult || paperCheckResult.exists}
                  className="flex-1 py-2 px-4 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: "#166534",
                    color: "#FFFFFF"
                  }}
                >
                  Upload File
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
