import { FiDownload, FiFileText, FiEye } from "react-icons/fi";

interface DocumentCardProps {
  title: string;
  author?: string;
  metadata?: string;
  downloadUrl?: string;
  onDownload?: () => void;
  onPreview?: () => void;
}

export default function DocumentCard({
  title,
  author,
  metadata,
  onDownload,
  onPreview,
}: DocumentCardProps) {
  return (
    <div
      className="rounded-2xl border overflow-hidden group cursor-pointer transition-all duration-200"
      style={{
        backgroundColor: "#FFFFFF",
        borderColor: "#E2E8F0",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.09)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
      }}
    >
      {/* Thumbnail strip */}
      <div
        className="w-full h-24 flex items-center justify-center relative"
        style={{ backgroundColor: "#F1F5F9" }}
      >
        <FiFileText
          className="w-9 h-9 transition-colors duration-200 group-hover:text-green-700"
          style={{ color: "#CBD5E1" }}
          aria-hidden="true"
        />

        {/* Hover action overlay */}
        <div
          className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{ backgroundColor: "rgba(22,101,52,0.08)" }}
        >
          {onPreview && (
            <button
              onClick={(e) => { e.stopPropagation(); onPreview(); }}
              className="p-2 rounded-lg transition-colors duration-200 cursor-pointer"
              style={{ backgroundColor: "#166534", color: "#FFFFFF" }}
              aria-label="Preview document"
            >
              <FiEye className="w-4 h-4" />
            </button>
          )}
          {onDownload && (
            <button
              onClick={(e) => { e.stopPropagation(); onDownload(); }}
              className="p-2 rounded-lg transition-colors duration-200 cursor-pointer"
              style={{ backgroundColor: "#FFFFFF", color: "#166534", border: "1px solid #DCFCE7" }}
              aria-label="Download document"
            >
              <FiDownload className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3
          className="font-bold text-sm mb-1 line-clamp-2 tracking-tight"
          style={{ color: "#1E293B", fontFamily: "var(--font-jakarta)" }}
        >
          {title}
        </h3>

        {author && (
          <p className="text-xs mb-0.5" style={{ color: "#475569" }}>
            By {author}
          </p>
        )}

        {metadata && (
          <p className="text-xs" style={{ color: "#94A3B8" }}>
            {metadata}
          </p>
        )}
      </div>
    </div>
  );
}
