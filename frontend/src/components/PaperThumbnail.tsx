"use client";

import { useEffect, useRef, useState } from "react";
import { FiFileText } from "react-icons/fi";

interface PaperThumbnailProps {
  paperId: string;
  getPdfUrl: (id: string) => Promise<string>;
}

// Cache rendered thumbnails so we don't re-fetch the same PDF
const thumbnailCache: Record<string, string> = {};

export default function PaperThumbnail({ paperId, getPdfUrl }: PaperThumbnailProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(thumbnailCache[paperId] ?? null);
  const [failed, setFailed] = useState(false);
  const didRender = useRef(false);

  useEffect(() => {
    if (dataUrl || failed || didRender.current) return;
    didRender.current = true;

    const render = async () => {
      try {
        const url = await getPdfUrl(paperId);
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

        const doc = await pdfjsLib.getDocument({ url, withCredentials: false, httpHeaders: {} }).promise;
        const page = await doc.getPage(1);
        const viewport = page.getViewport({ scale: 0.5 });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d")!;
        await (page.render as any)({ canvasContext: ctx, viewport }).promise;

        const result = canvas.toDataURL("image/jpeg", 0.75);
        thumbnailCache[paperId] = result;
        setDataUrl(result);
      } catch {
        setFailed(true);
      }
    };

    render();
  }, [paperId]);

  if (failed || (!dataUrl && !didRender.current)) {
    return (
      <div
        className="w-full h-36 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: "#F1F5F9" }}
      >
        <FiFileText className="w-10 h-10" style={{ color: "#CBD5E1" }} />
      </div>
    );
  }

  if (!dataUrl) {
    return (
      <div
        className="w-full h-36 rounded-xl flex items-center justify-center animate-pulse"
        style={{ backgroundColor: "#F1F5F9" }}
      >
        <FiFileText className="w-10 h-10" style={{ color: "#E2E8F0" }} />
      </div>
    );
  }

  return (
    <div className="w-full h-36 rounded-xl overflow-hidden" style={{ backgroundColor: "#F1F5F9" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={dataUrl}
        alt="Paper preview"
        className="w-full h-full object-cover object-top"
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        style={{ userSelect: "none", pointerEvents: "none" }}
      />
    </div>
  );
}
