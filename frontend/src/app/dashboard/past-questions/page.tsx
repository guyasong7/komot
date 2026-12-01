"use client";

import { useEffect, useState, useRef } from "react";
import { FiUpload, FiSearch, FiFilter, FiEye, FiX, FiCheck, FiAlertCircle, FiFileText, FiLock } from "react-icons/fi";
import { questionBankApi, schoolsApi } from "@/lib/api/endpoints";
import type { QuestionPaper, School, Department } from "@/types/api";
import { toast } from "sonner";
import { useStaggerIn } from "@/lib/animations";

export default function PastQuestionsPage() {
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [filteredPapers, setFilteredPapers] = useState<QuestionPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [previewPaper, setPreviewPaper] = useState<QuestionPaper | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "checking" | "duplicate" | "ready" | "uploading" | "success">("idle");
  const [duplicateInfo, setDuplicateInfo] = useState<any>(null);
  const [extractedMetadata, setExtractedMetadata] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter states
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<string>("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");

  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useStaggerIn(headerRef, "[data-animate]", { delay: 0.05, stagger: 0.08 });
  useStaggerIn(listRef, "[data-card]", { delay: 0.2, stagger: 0.05 });

  useEffect(() => {
    fetchAllPapers();
    fetchSchools();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [papers, searchQuery, selectedSchool, selectedDepartment, selectedCourse]);

  const fetchSchools = async () => {
    try {
      const response = await schoolsApi.listSchools();
      setSchools(response.results);
    } catch (error) {
      console.error("Failed to load schools:", error);
    }
  };

  const fetchAllPapers = async () => {
    try {
      let allPapers: QuestionPaper[] = [];
      let currentPage = 1;
      let hasNextPage = true;

      while (hasNextPage) {
        const response = await questionBankApi.listPapers({ page: currentPage });
        allPapers = [...allPapers, ...response.results];

        if (response.next) {
          currentPage++;
        } else {
          hasNextPage = false;
        }
      }

      setPapers(allPapers);
      setFilteredPapers(allPapers);
    } catch (error) {
      console.error("Failed to load papers:", error);
      toast.error("Failed to load past questions");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...papers];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (paper) =>
          paper.course_code?.toLowerCase().includes(query) ||
          paper.course_title?.toLowerCase().includes(query)
      );
    }

    // School filter
    if (selectedSchool) {
      filtered = filtered.filter((paper) => paper.school_id === selectedSchool);
    }

    // Department filter
    if (selectedDepartment) {
      filtered = filtered.filter((paper) => paper.department_id === selectedDepartment);
    }

    // Course filter (by course code)
    if (selectedCourse) {
      filtered = filtered.filter((paper) => paper.course_code?.toLowerCase().includes(selectedCourse.toLowerCase()));
    }

    setFilteredPapers(filtered);
  };

  const clearFilters = () => {
    setSelectedSchool("");
    setSelectedDepartment("");
    setSelectedCourse("");
    setSearchQuery("");
  };

  const activeFiltersCount = [selectedSchool, selectedDepartment, selectedCourse].filter(Boolean).length;

  // Get unique departments from filtered papers
  const availableDepartments = Array.from(
    new Set(
      papers
        .filter((p) => !selectedSchool || p.school_id === selectedSchool)
        .map((p) => JSON.stringify({ id: p.department_id, name: p.department_name }))
    )
  )
    .map((str) => JSON.parse(str))
    .filter((d) => d.id && d.name);

  // Get unique courses from filtered papers
  const availableCourses = Array.from(
    new Set(
      papers
        .filter((p) => (!selectedSchool || p.school_id === selectedSchool) && (!selectedDepartment || p.department_id === selectedDepartment))
        .map((p) => JSON.stringify({ code: p.course_code, title: p.course_title }))
    )
  )
    .map((str) => JSON.parse(str))
    .filter((c) => c.code && c.title);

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
      await fetchAllPapers();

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

  const handlePreview = async (paper: QuestionPaper) => {
    setPreviewPaper(paper);
    setPreviewLoading(true);
    setPreviewUrl(null);
    try {
      const result = await questionBankApi.downloadPaper(paper.id);
      setPreviewUrl(result.url);
    } catch (error) {
      toast.error("Could not load preview");
      setPreviewPaper(null);
    } finally {
      setPreviewLoading(false);
    }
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
                {filteredPapers.length} of {papers.length} papers
                {activeFiltersCount > 0 && ` (${activeFiltersCount} filter${activeFiltersCount > 1 ? "s" : ""} active)`}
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
              onClick={() => setFilterModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors relative"
              style={{
                backgroundColor: activeFiltersCount > 0 ? "#F0FDF4" : "#F8FAFC",
                border: activeFiltersCount > 0 ? "1px solid #DCFCE7" : "1px solid #E2E8F0",
                color: activeFiltersCount > 0 ? "#166534" : "#475569",
              }}
            >
              <FiFilter className="w-4 h-4" />
              Filter
              {activeFiltersCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
                >
                  {activeFiltersCount}
                </span>
              )}
            </button>
            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                style={{ backgroundColor: "#F8FAFC", border: "1px solid #E2E8F0", color: "#475569" }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Papers Grid */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-8" ref={listRef}>
        {filteredPapers.length === 0 ? (
          <div className="text-center py-16">
            <FiFileText className="w-16 h-16 mx-auto mb-4" style={{ color: "#CBD5E1" }} />
            <h3 className="text-lg font-bold mb-2" style={{ color: "#475569" }}>
              {papers.length === 0 ? "No papers yet" : "No papers match your filters"}
            </h3>
            <p className="text-sm mb-6" style={{ color: "#64748B" }}>
              {papers.length === 0
                ? "Be the first to upload a past question paper"
                : "Try adjusting your search or filters"}
            </p>
            {papers.length === 0 ? (
              <button
                onClick={() => setUploadModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
              >
                <FiUpload className="w-4 h-4" />
                Upload Paper
              </button>
            ) : (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPapers.map((paper) => (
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
                    onClick={() => handlePreview(paper)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
                  >
                    <FiEye className="w-4 h-4" />
                    View Paper
                  </button>
                  <div
                    className="flex items-center justify-center px-3 py-2 rounded-lg text-xs"
                    style={{ backgroundColor: "#F1F5F9", color: "#94A3B8" }}
                    title="Downloading is disabled"
                  >
                    <FiLock className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filter Modal */}
      {filterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative" style={{ maxHeight: "90vh", overflowY: "auto" }}>
            <button
              onClick={() => setFilterModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg transition-colors"
              style={{ color: "#64748B" }}
            >
              <FiX className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-6" style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}>
              Filter Papers
            </h2>

            <div className="space-y-4">
              {/* School Filter */}
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: "#1E293B" }}>
                  School
                </label>
                <select
                  value={selectedSchool}
                  onChange={(e) => {
                    setSelectedSchool(e.target.value);
                    setSelectedDepartment(""); // Reset dependent filters
                    setSelectedCourse("");
                  }}
                  className="w-full px-4 py-2.5 rounded-xl text-sm"
                  style={{
                    backgroundColor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    color: "#1E293B",
                    outline: "none",
                  }}
                >
                  <option value="">All Schools</option>
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Department Filter */}
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: "#1E293B" }}>
                  Department
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => {
                    setSelectedDepartment(e.target.value);
                    setSelectedCourse(""); // Reset dependent filter
                  }}
                  disabled={!selectedSchool}
                  className="w-full px-4 py-2.5 rounded-xl text-sm"
                  style={{
                    backgroundColor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    color: "#1E293B",
                    outline: "none",
                    opacity: !selectedSchool ? 0.5 : 1,
                  }}
                >
                  <option value="">All Departments</option>
                  {availableDepartments.map((dept: any) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Course Filter */}
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: "#1E293B" }}>
                  Course
                </label>
                <input
                  type="text"
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  placeholder="Enter course code (e.g., CS101)"
                  className="w-full px-4 py-2.5 rounded-xl text-sm"
                  style={{
                    backgroundColor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    color: "#1E293B",
                    outline: "none",
                  }}
                />
                {availableCourses.length > 0 && (
                  <div className="mt-2 max-h-40 overflow-y-auto space-y-1">
                    {availableCourses.slice(0, 5).map((course: any, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedCourse(course.code)}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs transition-colors"
                        style={{
                          backgroundColor: selectedCourse === course.code ? "#F0FDF4" : "#F8FAFC",
                          color: "#475569",
                        }}
                      >
                        <span className="font-semibold" style={{ color: "#166534" }}>{course.code}</span> - {course.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  clearFilters();
                  setFilterModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
                style={{ backgroundColor: "#F1F5F9", color: "#475569" }}
              >
                Clear All
              </button>
              <button
                onClick={() => setFilterModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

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

      {/* ── PDF Preview Modal (view-only, no download/screenshot) ── */}
      {previewPaper && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          style={{ backgroundColor: "rgba(0,0,0,0.85)" }}
        >
          {/* Protected styles: block print, selection, right-click */}
          <style>{`
            .pdf-protected-viewer {
              user-select: none;
              -webkit-user-select: none;
              pointer-events: none;
            }
            @media print {
              body * { visibility: hidden !important; }
            }
          `}</style>

          {/* Top bar */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
            style={{ backgroundColor: "#1E293B", borderColor: "#334155" }}
          >
            <div>
              <p className="text-xs font-bold tracking-widest uppercase mb-0.5" style={{ color: "#16A34A" }}>
                {previewPaper.course_code || "N/A"}
              </p>
              <h3 className="font-bold text-white text-base">
                {previewPaper.course_title || "Untitled Paper"}
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                style={{ backgroundColor: "rgba(239,68,68,0.15)", color: "#FCA5A5" }}
              >
                <FiLock className="w-3.5 h-3.5" />
                View only — no download
              </div>
              <button
                onClick={() => { setPreviewPaper(null); setPreviewUrl(null); }}
                className="p-2 rounded-lg transition-colors"
                style={{ color: "#94A3B8" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#FFFFFF"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "#94A3B8"; }}
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Viewer */}
          <div
            className="flex-1 overflow-hidden relative"
            onContextMenu={(e) => e.preventDefault()}
          >
            {previewLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {previewUrl && !previewLoading && (
              <>
                {/* Transparent overlay blocks right-click save and drag */}
                <div
                  className="absolute inset-0 z-10"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  style={{ cursor: "not-allowed" }}
                />
                <iframe
                  src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`}
                  className="pdf-protected-viewer w-full h-full"
                  style={{ border: "none", pointerEvents: "none" }}
                  title="Paper preview"
                />
              </>
            )}

            {!previewUrl && !previewLoading && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <FiFileText className="w-16 h-16 mx-auto mb-4" style={{ color: "#475569" }} />
                  <p className="font-medium" style={{ color: "#94A3B8" }}>Preview unavailable</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
