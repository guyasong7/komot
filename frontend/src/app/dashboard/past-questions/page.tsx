"use client";

import { useEffect, useState, useRef } from "react";
import { FiUpload, FiSearch, FiFilter, FiEye, FiX, FiCheck, FiAlertCircle, FiFileText, FiLock, FiTrash2, FiPlus } from "react-icons/fi";
import { questionBankApi, schoolsApi } from "@/lib/api/endpoints";
import type { QuestionPaper, School } from "@/types/api";
import { toast } from "sonner";
import { useStaggerIn } from "@/lib/animations";

type UploadEntry = {
  id: string;
  file: File;
  courseCode: string;
  year: string;
  semester: string;
  status: "pending" | "checking" | "duplicate" | "ready" | "uploading" | "done" | "error";
  duplicateCount?: number;
  error?: string;
};

export default function PastQuestionsPage() {
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [filteredPapers, setFilteredPapers] = useState<QuestionPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [previewPaper, setPreviewPaper] = useState<QuestionPaper | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Bulk upload entries
  const [uploadEntries, setUploadEntries] = useState<UploadEntry[]>([]);
  const [uploadingAll, setUploadingAll] = useState(false);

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

  const tryParseFilename = (filename: string) => {
    const name = filename.replace(/\.pdf$/i, "").trim();
    // CODE_YEAR_SEM or CODE-YEAR-SEM
    const p1 = name.match(/^([A-Za-z]{2,}\d{2,})[_\-\s]+(\d{4})[_\-\s]+(\d)$/i);
    if (p1) return { courseCode: p1[1].toUpperCase(), year: p1[2], semester: p1[3] };
    // CODE_YEAR
    const p2 = name.match(/^([A-Za-z]{2,}\d{2,})[_\-\s]+(\d{4})$/i);
    if (p2) return { courseCode: p2[1].toUpperCase(), year: p2[2], semester: "" };
    // Extract year + code from anywhere
    const yearMatch = name.match(/\b(20\d{2})\b/);
    const codeMatch = name.match(/\b([A-Za-z]{2,}\d{2,})\b/i);
    return {
      courseCode: codeMatch ? codeMatch[1].toUpperCase() : "",
      year: yearMatch ? yearMatch[1] : "",
      semester: "",
    };
  };

  const validatePDF = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      // 1. Extension check
      if (!file.name.toLowerCase().endsWith(".pdf")) { resolve(false); return; }
      // 2. MIME type check
      if (file.type !== "application/pdf") { resolve(false); return; }
      // 3. Magic bytes check — real PDFs start with "%PDF"
      const reader = new FileReader();
      reader.onload = (e) => {
        const bytes = new Uint8Array(e.target?.result as ArrayBuffer);
        // %PDF = 0x25 0x50 0x44 0x46
        const isPDF = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
        resolve(isPDF);
      };
      reader.onerror = () => resolve(false);
      reader.readAsArrayBuffer(file.slice(0, 8));
    });
  };

  const addFiles = async (files: FileList | File[]) => {
    const arr = Array.from(files);
    const validated: File[] = [];
    const rejected: string[] = [];

    for (const file of arr) {
      const ok = await validatePDF(file);
      if (ok) validated.push(file);
      else rejected.push(file.name);
    }

    if (rejected.length > 0) {
      toast.error(`Rejected: ${rejected.join(", ")} — only valid PDF files are allowed`);
    }
    const pdfs = validated;
    const entries: UploadEntry[] = pdfs.map((file) => {
      const parsed = tryParseFilename(file.name);
      return {
        id: `${Date.now()}-${Math.random()}`,
        file,
        courseCode: parsed.courseCode,
        year: parsed.year,
        semester: parsed.semester,
        status: "pending",
      };
    });
    setUploadEntries((prev) => [...prev, ...entries]);
  };

  const updateEntry = (id: string, patch: Partial<UploadEntry>) =>
    setUploadEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const removeEntry = (id: string) =>
    setUploadEntries((prev) => prev.filter((e) => e.id !== id));

  const checkDuplicate = async (entry: UploadEntry) => {
    updateEntry(entry.id, { status: "checking" });
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.komot.online";
      const res = await fetch(`${apiUrl}/api/question-bank/check-exists/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({ course_code: entry.courseCode, year: entry.year, semester: entry.semester }),
      });
      const result = await res.json();
      updateEntry(entry.id, result.exists
        ? { status: "duplicate", duplicateCount: result.count }
        : { status: "ready" });
    } catch {
      updateEntry(entry.id, { status: "ready" });
    }
  };

  const checkAllDuplicates = async () => {
    const toCheck = uploadEntries.filter((e) => e.status === "pending" || e.status === "ready");
    for (const entry of toCheck) await checkDuplicate(entry);
    toast.success("Duplicate check complete");
  };

  const uploadSingle = async (entry: UploadEntry) => {
    updateEntry(entry.id, { status: "uploading" });
    try {
      const fd = new FormData();
      fd.append("file", entry.file);
      fd.append("course_code", entry.courseCode);
      fd.append("year", entry.year);
      fd.append("semester", entry.semester);
      await questionBankApi.submitPaper(fd);
      updateEntry(entry.id, { status: "done" });
    } catch {
      updateEntry(entry.id, { status: "error", error: "Upload failed" });
    }
  };

  const uploadAll = async () => {
    const toUpload = uploadEntries.filter((e) => e.status === "ready");
    if (toUpload.length === 0) {
      toast.warning("No papers ready. Run duplicate check first.");
      return;
    }
    setUploadingAll(true);
    for (const entry of toUpload) await uploadSingle(entry);
    setUploadingAll(false);
    toast.success(`${toUpload.length} paper(s) uploaded!`);
    await fetchAllPapers();
  };

  const closeUploadModal = () => {
    setUploadModalOpen(false);
    setUploadEntries([]);
    setUploadingAll(false);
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

  const readyCount = uploadEntries.filter((e) => e.status === "ready").length;
  const doneCount = uploadEntries.filter((e) => e.status === "done").length;
  const duplicateCount = uploadEntries.filter((e) => e.status === "duplicate").length;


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
      {/* ── Bulk Upload Modal ── */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="bg-white rounded-2xl w-full max-w-2xl flex flex-col" style={{ maxHeight: "90vh" }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "#E2E8F0" }}>
              <div>
                <h2 className="text-xl font-bold" style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}>Upload Past Questions</h2>
                <p className="text-xs mt-0.5" style={{ color: "#64748B" }}>Upload one or multiple PDFs — metadata is extracted automatically</p>
              </div>
              <button onClick={closeUploadModal} className="p-2 rounded-lg" style={{ color: "#64748B" }}><FiX className="w-5 h-5" /></button>
            </div>

            <label
              className="mx-6 mt-4 block cursor-pointer"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
            >
              <div className="border-2 border-dashed rounded-xl p-6 text-center transition-colors" style={{ borderColor: "#DCFCE7", backgroundColor: "#F0FDF4" }}>
                <FiUpload className="w-8 h-8 mx-auto mb-2" style={{ color: "#166534" }} />
                <p className="font-semibold text-sm" style={{ color: "#166534" }}>Drop PDFs here or click to select</p>
                <p className="text-xs mt-1" style={{ color: "#64748B" }}>Any filename works — edit the details below</p>
              </div>
              <input type="file" accept="application/pdf" multiple className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
            </label>

            {uploadEntries.length > 0 && (
              <div className="flex-1 overflow-y-auto px-6 mt-4 space-y-3 pb-2">
                {uploadEntries.map((entry) => (
                  <div key={entry.id} className="rounded-xl border p-4" style={{
                    borderColor: entry.status === "duplicate" ? "#FECACA" : entry.status === "done" ? "#DCFCE7" : entry.status === "error" ? "#FECACA" : "#E2E8F0",
                    backgroundColor: entry.status === "duplicate" ? "#FEF2F2" : entry.status === "done" ? "#F0FDF4" : "#FFFFFF",
                  }}>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {(entry.status === "checking" || entry.status === "uploading") ? (
                          <div className="w-5 h-5 border-2 border-green-700 border-t-transparent rounded-full animate-spin" />
                        ) : entry.status === "done" ? (
                          <FiCheck className="w-5 h-5" style={{ color: "#166534" }} />
                        ) : (entry.status === "duplicate" || entry.status === "error") ? (
                          <FiAlertCircle className="w-5 h-5" style={{ color: "#DC2626" }} />
                        ) : (
                          <FiFileText className="w-5 h-5" style={{ color: "#94A3B8" }} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate mb-2" style={{ color: "#475569" }}>{entry.file.name}</p>
                        {entry.status === "duplicate" ? (
                          <p className="text-xs font-semibold" style={{ color: "#DC2626" }}>Already in database ({entry.duplicateCount} match) — remove or skip</p>
                        ) : entry.status === "done" ? (
                          <p className="text-xs font-semibold" style={{ color: "#166534" }}>Uploaded successfully</p>
                        ) : entry.status === "error" ? (
                          <p className="text-xs font-semibold" style={{ color: "#DC2626" }}>{entry.error}</p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-xs mb-1" style={{ color: "#64748B" }}>Course Code</label>
                              <input value={entry.courseCode} onChange={(e) => updateEntry(entry.id, { courseCode: e.target.value.toUpperCase() })} placeholder="e.g. CS101" className="w-full px-2 py-1.5 rounded-lg text-xs" style={{ border: "1px solid #E2E8F0", outline: "none", color: "#1E293B" }} />
                            </div>
                            <div>
                              <label className="block text-xs mb-1" style={{ color: "#64748B" }}>Year</label>
                              <input value={entry.year} onChange={(e) => updateEntry(entry.id, { year: e.target.value })} placeholder="e.g. 2023" className="w-full px-2 py-1.5 rounded-lg text-xs" style={{ border: "1px solid #E2E8F0", outline: "none", color: "#1E293B" }} />
                            </div>
                            <div>
                              <label className="block text-xs mb-1" style={{ color: "#64748B" }}>Semester</label>
                              <input value={entry.semester} onChange={(e) => updateEntry(entry.id, { semester: e.target.value })} placeholder="e.g. 1" className="w-full px-2 py-1.5 rounded-lg text-xs" style={{ border: "1px solid #E2E8F0", outline: "none", color: "#1E293B" }} />
                            </div>
                          </div>
                        )}
                      </div>
                      {entry.status !== "uploading" && entry.status !== "done" && (
                        <button onClick={() => removeEntry(entry.id)} className="flex-shrink-0 p-1 rounded-lg" style={{ color: "#94A3B8" }}>
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {uploadEntries.length > 0 && (
              <div className="px-6 py-4 border-t flex items-center justify-between gap-3 flex-shrink-0" style={{ borderColor: "#E2E8F0" }}>
                <div className="text-xs" style={{ color: "#64748B" }}>
                  {uploadEntries.length} file{uploadEntries.length !== 1 ? "s" : ""}
                  {readyCount > 0 && <span className="ml-2 font-semibold" style={{ color: "#166534" }}>{readyCount} ready</span>}
                  {duplicateCount > 0 && <span className="ml-2 font-semibold" style={{ color: "#DC2626" }}>{duplicateCount} duplicate{duplicateCount !== 1 ? "s" : ""}</span>}
                  {doneCount > 0 && <span className="ml-2 font-semibold" style={{ color: "#16A34A" }}>{doneCount} done</span>}
                </div>
                <div className="flex gap-2">
                  <button onClick={checkAllDuplicates} disabled={uploadingAll} className="px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-50" style={{ backgroundColor: "#F1F5F9", color: "#475569" }}>Check Duplicates</button>
                  <button onClick={uploadAll} disabled={uploadingAll || readyCount === 0} className="px-5 py-2 rounded-xl text-sm font-semibold disabled:opacity-50" style={{ backgroundColor: "#166534", color: "#FFFFFF" }}>
                    {uploadingAll ? "Uploading…" : `Upload ${readyCount > 0 ? readyCount : ""} Paper${readyCount !== 1 ? "s" : ""}`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── PDF Viewer Modal ── */}
      {previewPaper && (
        <div className="fixed inset-0 z-50 flex flex-col" style={{ backgroundColor: "rgba(0,0,0,0.92)" }}>
          <div className="flex items-center justify-between px-6 py-3 flex-shrink-0" style={{ backgroundColor: "#1E293B", borderBottom: "1px solid #334155" }}>
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "#16A34A" }}>{previewPaper.course_code || "N/A"}</p>
              <h3 className="font-bold text-white text-sm truncate">{previewPaper.course_title || "Untitled Paper"}</h3>
            </div>
            <button onClick={() => { setPreviewPaper(null); setPreviewUrl(null); }} className="ml-4 flex-shrink-0 p-2 rounded-lg transition-colors" style={{ color: "#94A3B8" }}>
              <FiX className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-hidden relative">
            {previewLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            {previewUrl && !previewLoading && (
              <iframe
                src={`${previewUrl}#toolbar=1&navpanes=1&scrollbar=1&view=FitH`}
                className="w-full h-full"
                style={{ border: "none" }}
                title="Paper viewer"
                allowFullScreen
              />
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
