"use client";

import { useEffect, useState, useRef } from "react";
import { FiUpload, FiSearch, FiFilter, FiDownload, FiEye, FiX, FiCheck, FiAlertCircle, FiFileText } from "react-icons/fi";
import { questionBankApi } from "@/lib/api/endpoints";
import type { QuestionPaper } from "@/types/api";
import { toast } from "sonner";
import { useStaggerIn } from "@/lib/animations";

export default function PastQuestionsPage() {
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "checking" | "duplicate" | "ready" | "uploading" | "success">("idle");
  const [duplicateInfo, setDuplicateInfo] = useState<any>(null);
  const [extractedMetadata, setExtractedMetadata] = useState<any>(null);

  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useStaggerIn(headerRef, "[data-animate]", { delay: 0.05, stagger: 0.08 });
  useStaggerIn(listRef, "[data-card]", { delay: 0.2, stagger: 0.05 });

  useEffect(() => {
    fetchPapers();
  }, []);

  const fetchPapers = async () => {
    try {
      const response = await questionBankApi.listPapers();
      setPapers(response.results);
    } catch (error) {
      console.error("Failed to load papers:", error);
      toast.error("Failed to load past questions");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (file: File) => {
    if (!file.type.includes("pdf")) {
      toast.error("Please upload a PDF file");
      return;
    }

    setUploadFile(file);
    setUploadStatus("checking");
    setExtracting(true);

    // Extract metadata from PDF filename and content
    await extractMetadataFromPDF(file);
  };

  const extractMetadataFromPDF = async (file: File) => {
    try {
      // Simulate metadata extraction from filename pattern
      // Expected format: COURSECODE_YEAR_SEMESTER.pdf (e.g., CS101_2023_1.pdf)
      const filename = file.name.replace(".pdf", "");
      const parts = filename.split("_");

      let courseCode = "";
      let year = "";
      let semester = "";

      // Try to extract from filename
      if (parts.length >= 3) {
        courseCode = parts[0];
        year = parts[1];
        semester = parts[2];
      }

      const metadata = {
        course_code: courseCode,
        year: year,
        semester: semester,
        filename: file.name,
        size: file.size,
      };

      setExtractedMetadata(metadata);
      setExtracting(false);

      // Check for duplicates
      if (courseCode && year && semester) {
        await checkForDuplicate(courseCode, year, semester);
      } else {
        setUploadStatus("ready");
        toast.warning("Could not extract metadata from filename. Please name your file like: CS101_2023_1.pdf");
      }
    } catch (error) {
      console.error("Metadata extraction failed:", error);
      setExtracting(false);
      setUploadStatus("ready");
      toast.error("Failed to extract metadata");
    }
  };

  const checkForDuplicate = async (courseCode: string, year: string, semester: string) => {
    setCheckingDuplicate(true);
    setUploadStatus("checking");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.komot.online";
      const response = await fetch(`${apiUrl}/api/question-bank/check-exists/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({
          course_code: courseCode,
          year: year,
          semester: semester,
        }),
      });

      const result = await response.json();

      if (result.exists) {
        setUploadStatus("duplicate");
        setDuplicateInfo(result);
        toast.warning(`Found ${result.count} similar paper(s) in the database`);
      } else {
        setUploadStatus("ready");
        toast.success("No duplicates found. Ready to upload!");
      }
    } catch (error) {
      console.error("Duplicate check failed:", error);
      setUploadStatus("ready");
      toast.error("Could not check for duplicates");
    } finally {
      setCheckingDuplicate(false);
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) return;

    setUploadStatus("uploading");

    try {
      const formData = new FormData();
      formData.append("file", uploadFile);

      if (extractedMetadata) {
        formData.append("course_code", extractedMetadata.course_code);
        formData.append("year", extractedMetadata.year);
        formData.append("semester", extractedMetadata.semester);
      }

      await questionBankApi.submitPaper(formData);

      setUploadStatus("success");
      toast.success("Paper uploaded successfully! Processing...");

      // Refresh list
      await fetchPapers();

      // Close modal after delay
      setTimeout(() => {
        closeUploadModal();
      }, 2000);
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("Failed to upload paper");
      setUploadStatus("ready");
    }
  };

  const closeUploadModal = () => {
    setUploadModalOpen(false);
    setUploadFile(null);
    setUploadStatus("idle");
    setDuplicateInfo(null);
    setExtractedMetadata(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6" style={{ backgroundColor: "#F8FAFC" }}>
        <div className="animate-pulse space-y-4 max-w-6xl mx-auto">
          <div className="h-10 rounded-xl w-64" style={{ backgroundColor: "#E2E8F0" }} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-48 rounded-2xl" style={{ backgroundColor: "#E2E8F0" }} />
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
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-6" ref={headerRef}>
          <div className="flex items-center justify-between mb-4" data-animate>
            <div>
              <h1
                className="text-2xl md:text-3xl font-extrabold tracking-tight"
                style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
              >
                Past Questions
              </h1>
              <p className="text-sm mt-1" style={{ color: "#64748B" }}>
                {papers.length} papers available
              </p>
            </div>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:brightness-110"
              style={{
                backgroundColor: "#166534",
                color: "#FFFFFF",
                boxShadow: "0 4px 14px rgba(22,101,52,0.25)",
              }}
            >
              <FiUpload className="w-4 h-4" />
              Upload Paper
            </button>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-3" data-animate>
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#94A3B8" }} />
              <input
                type="search"
                placeholder="Search by course code or title..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
                style={{
                  backgroundColor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  color: "#1E293B",
                  outline: "none",
                }}
              />
            </div>
            <button
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
              style={{ backgroundColor: "#F8FAFC", border: "1px solid #E2E8F0", color: "#475569" }}
            >
              <FiFilter className="w-4 h-4" />
              Filter
            </button>
          </div>
        </div>
      </div>

      {/* Papers Grid */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-8" ref={listRef}>
        {papers.length === 0 ? (
          <div className="text-center py-16">
            <FiFileText className="w-16 h-16 mx-auto mb-4" style={{ color: "#CBD5E1" }} />
            <h3 className="text-lg font-bold mb-2" style={{ color: "#475569" }}>
              No papers yet
            </h3>
            <p className="text-sm mb-6" style={{ color: "#64748B" }}>
              Be the first to upload a past question paper
            </p>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
            >
              <FiUpload className="w-4 h-4" />
              Upload Paper
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {papers.map((paper) => (
              <div
                key={paper.id}
                data-card
                className="rounded-2xl p-5 border transition-all duration-200 hover:shadow-lg"
                style={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0" }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="text-xs font-bold tracking-wider uppercase mb-1" style={{ color: "#16A34A" }}>
                      {paper.course_code || "N/A"}
                    </p>
                    <h3 className="font-bold text-base leading-tight" style={{ color: "#1E293B" }}>
                      {paper.course_title || "Untitled Paper"}
                    </h3>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-xs" style={{ color: "#64748B" }}>
                    <span>Year: {paper.academic_year_name || "N/A"}</span>
                    <span>•</span>
                    <span>Semester: {paper.semester_name || "N/A"}</span>
                  </div>
                  <p className="text-xs" style={{ color: "#94A3B8" }}>
                    {paper.school_name || "No school"} • {paper.department_name || "No department"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{ backgroundColor: "#F0FDF4", color: "#166534", border: "1px solid #DCFCE7" }}
                  >
                    <FiEye className="w-4 h-4" />
                    Preview
                  </button>
                  <button
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
                  >
                    <FiDownload className="w-4 h-4" />
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative" style={{ maxHeight: "90vh", overflowY: "auto" }}>
            <button
              onClick={closeUploadModal}
              className="absolute top-4 right-4 p-2 rounded-lg transition-colors"
              style={{ color: "#64748B" }}
            >
              <FiX className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-4" style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}>
              Upload Past Question
            </h2>

            {uploadStatus === "idle" && (
              <label className="block">
                <div
                  className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors hover:border-green-700"
                  style={{ borderColor: "#DCFCE7", backgroundColor: "#F0FDF4" }}
                >
                  <FiUpload className="w-12 h-12 mx-auto mb-3" style={{ color: "#166534" }} />
                  <p className="font-semibold mb-1" style={{ color: "#166534" }}>
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs" style={{ color: "#64748B" }}>
                    PDF only • Name format: CS101_2023_1.pdf
                  </p>
                </div>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
              </label>
            )}

            {(extracting || checkingDuplicate) && (
              <div className="text-center py-8">
                <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="font-medium" style={{ color: "#166534" }}>
                  {extracting ? "Extracting metadata..." : "Checking for duplicates..."}
                </p>
              </div>
            )}

            {uploadStatus === "duplicate" && duplicateInfo && (
              <div className="rounded-xl p-4 mb-4" style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA" }}>
                <div className="flex items-start gap-3">
                  <FiAlertCircle className="w-5 h-5 flex-shrink-0" style={{ color: "#DC2626" }} />
                  <div>
                    <p className="font-bold text-sm mb-1" style={{ color: "#991B1B" }}>
                      Paper already exists
                    </p>
                    <p className="text-xs" style={{ color: "#B91C1C" }}>
                      Found {duplicateInfo.count} similar paper(s). Please upload a different paper.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {uploadStatus === "ready" && extractedMetadata && (
              <div className="space-y-4">
                <div className="rounded-xl p-4" style={{ backgroundColor: "#F0FDF4", border: "1px solid #DCFCE7" }}>
                  <div className="flex items-start gap-3">
                    <FiCheck className="w-5 h-5 flex-shrink-0" style={{ color: "#166534" }} />
                    <div className="flex-1">
                      <p className="font-bold text-sm mb-2" style={{ color: "#166534" }}>
                        Ready to upload
                      </p>
                      <div className="text-xs space-y-1" style={{ color: "#15803D" }}>
                        <p><strong>Course:</strong> {extractedMetadata.course_code || "Unknown"}</p>
                        <p><strong>Year:</strong> {extractedMetadata.year || "Unknown"}</p>
                        <p><strong>Semester:</strong> {extractedMetadata.semester || "Unknown"}</p>
                        <p><strong>File:</strong> {extractedMetadata.filename}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleUpload}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all"
                  style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
                >
                  <FiUpload className="w-4 h-4" />
                  Upload Paper
                </button>
              </div>
            )}

            {uploadStatus === "uploading" && (
              <div className="text-center py-8">
                <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="font-medium" style={{ color: "#166534" }}>
                  Uploading and processing paper...
                </p>
              </div>
            )}

            {uploadStatus === "success" && (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: "#DCFCE7" }}>
                  <FiCheck className="w-8 h-8" style={{ color: "#166534" }} />
                </div>
                <p className="font-bold text-lg mb-1" style={{ color: "#166534" }}>
                  Upload successful!
                </p>
                <p className="text-sm" style={{ color: "#64748B" }}>
                  Your paper is being processed
                </p>
              </div>
            )}

            {(uploadStatus === "duplicate" || uploadStatus === "ready") && (
              <button
                onClick={closeUploadModal}
                className="w-full mt-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                style={{ backgroundColor: "#F1F5F9", color: "#475569" }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
