"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiZoomIn,
  FiZoomOut,
  FiMaximize2,
  FiMinimize2,
  FiX,
  FiFileText,
} from "react-icons/fi";

interface PDFViewerProps {
  url: string;
  title?: string;
  courseCode?: string;
  onClose: () => void;
}

export default function PDFViewer({ url, title, courseCode, onClose }: PDFViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.2);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);

  // Load PDF.js dynamically (avoid SSR issues)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const loadPDF = async () => {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

        const doc = await pdfjsLib.getDocument({
          url,
          withCredentials: false,
          httpHeaders: {},
        }).promise;

        if (cancelled) return;
        setPdf(doc);
        setTotalPages(doc.numPages);
        setCurrentPage(1);
        setLoading(false);
      } catch (err: any) {
        if (cancelled) return;
        console.error("PDF load error:", err);
        setError("Could not load the PDF. The file may be unavailable.");
        setLoading(false);
      }
    };

    loadPDF();
    return () => { cancelled = true; };
  }, [url]);

  // Render page whenever pdf/page/scale changes
  useEffect(() => {
    if (!pdf || !canvasRef.current) return;

    const renderPage = async () => {
      if (rendering) {
        renderTaskRef.current?.cancel?.();
      }
      setRendering(true);

      try {
        const page = await pdf.getPage(currentPage);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext("2d")!;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const task = page.render({ canvasContext: ctx, viewport });
        renderTaskRef.current = task;
        await task.promise;
        setRendering(false);
      } catch (err: any) {
        if (err?.name !== "RenderingCancelledException") {
          console.error("Render error:", err);
        }
        setRendering(false);
      }
    };

    renderPage();
  }, [pdf, currentPage, scale]);

  // Block context menu on canvas
  const blockContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  const prevPage = () => setCurrentPage((p) => Math.max(1, p - 1));
  const nextPage = () => setCurrentPage((p) => Math.min(totalPages, p + 1));
  const zoomIn = () => setScale((s) => Math.min(3.0, parseFloat((s + 0.2).toFixed(1))));
  const zoomOut = () => setScale((s) => Math.max(0.5, parseFloat((s - 0.2).toFixed(1))));

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") nextPage();
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") prevPage();
      if (e.key === "Escape") onClose();
      if (e.key === "+" || e.key === "=") zoomIn();
      if (e.key === "-") zoomOut();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [totalPages, onClose]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: "#0F172A" }}
    >
      {/* ── Top bar ── */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ backgroundColor: "#1E293B", borderBottom: "1px solid #334155" }}
      >
        {/* Paper info */}
        <div className="min-w-0 flex-1">
          {courseCode && (
            <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "#16A34A" }}>
              {courseCode}
            </p>
          )}
          <h3 className="font-semibold text-sm text-white truncate">
            {title || "Past Question"}
          </h3>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1 ml-4">
          {/* Zoom */}
          <button
            onClick={zoomOut}
            className="p-2 rounded-lg transition-colors text-slate-400 hover:text-white hover:bg-slate-700"
            title="Zoom out (-)"
          >
            <FiZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono text-slate-400 w-10 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={zoomIn}
            className="p-2 rounded-lg transition-colors text-slate-400 hover:text-white hover:bg-slate-700"
            title="Zoom in (+)"
          >
            <FiZoomIn className="w-4 h-4" />
          </button>

          <div className="w-px h-5 mx-1" style={{ backgroundColor: "#334155" }} />

          {/* Page nav */}
          <button
            onClick={prevPage}
            disabled={currentPage <= 1}
            className="p-2 rounded-lg transition-colors text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            title="Previous page (←)"
          >
            <FiChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs text-slate-400 whitespace-nowrap px-1">
            {totalPages > 0 ? `${currentPage} / ${totalPages}` : "—"}
          </span>
          <button
            onClick={nextPage}
            disabled={currentPage >= totalPages}
            className="p-2 rounded-lg transition-colors text-slate-400 hover:text-white hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
            title="Next page (→)"
          >
            <FiChevronRight className="w-4 h-4" />
          </button>

          <div className="w-px h-5 mx-1" style={{ backgroundColor: "#334155" }} />

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg transition-colors text-slate-400 hover:text-white hover:bg-slate-700"
            title="Fullscreen"
          >
            {isFullscreen ? <FiMinimize2 className="w-4 h-4" /> : <FiMaximize2 className="w-4 h-4" />}
          </button>

          {/* Close */}
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors text-slate-400 hover:text-white hover:bg-red-900/40"
            title="Close (Esc)"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── PDF canvas area ── */}
      <div
        className="flex-1 overflow-auto flex items-start justify-center py-6 px-4"
        style={{ backgroundColor: "#1a1a2e" }}
      >
        {loading && (
          <div className="flex items-center justify-center h-full w-full">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-slate-400">Loading PDF…</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center h-full w-full">
            <div className="text-center max-w-sm">
              <FiFileText className="w-16 h-16 mx-auto mb-4 text-slate-600" />
              <p className="font-semibold text-white mb-2">Could not load paper</p>
              <p className="text-sm text-slate-400">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div
            className="relative shadow-2xl rounded"
            onContextMenu={blockContextMenu}
            style={{ userSelect: "none", WebkitUserSelect: "none" } as React.CSSProperties}
          >
            {rendering && (
              <div className="absolute inset-0 flex items-center justify-center rounded bg-black/30 z-10">
                <div className="w-8 h-8 border-3 border-green-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            <canvas ref={canvasRef} className="block rounded" />
          </div>
        )}
      </div>

      {/* ── Bottom page indicator ── */}
      {!loading && !error && totalPages > 1 && (
        <div
          className="flex items-center justify-center gap-4 px-4 py-2.5 flex-shrink-0"
          style={{ backgroundColor: "#1E293B", borderTop: "1px solid #334155" }}
        >
          <button
            onClick={prevPage}
            disabled={currentPage <= 1}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all disabled:opacity-30"
            style={{ backgroundColor: "#334155", color: "#CBD5E1" }}
          >
            <FiChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="text-sm text-slate-400">
            Page <strong className="text-white">{currentPage}</strong> of <strong className="text-white">{totalPages}</strong>
          </span>
          <button
            onClick={nextPage}
            disabled={currentPage >= totalPages}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all disabled:opacity-30"
            style={{ backgroundColor: "#334155", color: "#CBD5E1" }}
          >
            Next <FiChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
