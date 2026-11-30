import { FiDownload, FiFileText } from "react-icons/fi";

interface DocumentCardProps {
  title: string;
  author?: string;
  metadata?: string;
  downloadUrl?: string;
  onDownload?: () => void;
}

export default function DocumentCard({
  title,
  author,
  metadata,
  downloadUrl,
  onDownload,
}: DocumentCardProps) {
  return (
    <div className="bg-white rounded-xl border border-border p-5 hover:shadow-lg transition-shadow duration-200 group cursor-pointer">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <FiFileText className="w-6 h-6 text-primary" />
        </div>
        <button
          onClick={onDownload}
          className="w-10 h-10 rounded-lg bg-background-secondary hover:bg-primary hover:text-white transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100"
          aria-label="Download document"
        >
          <FiDownload className="w-5 h-5" />
        </button>
      </div>

      <h3 className="font-semibold text-text mb-2 line-clamp-2">{title}</h3>

      {author && (
        <p className="text-sm text-text-muted mb-1">
          By {author}
        </p>
      )}

      {metadata && (
        <p className="text-xs text-text-muted">{metadata}</p>
      )}
    </div>
  );
}
