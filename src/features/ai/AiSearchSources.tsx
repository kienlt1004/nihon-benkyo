import { ExternalLink, Globe } from "lucide-react";
import type { GroundingSource } from "../../types";

interface AiSearchSourcesProps {
  sources: GroundingSource[];
}

export function AiSearchSources({ sources }: AiSearchSourcesProps) {
  if (sources.length === 0) return null;

  return (
    <div className="bg-slate-50 dark:bg-slate-900/70 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-3">
        <Globe size={17} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Nguồn web tham chiếu ({sources.length})
        </h4>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {sources.map((src, index) => (
          <a
            key={`${src.uri}-${index}`}
            href={src.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Globe size={12} aria-hidden="true" />
                <span className="truncate max-w-[200px]">
                  {new URL(src.uri).hostname.replace("www.", "")}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 line-clamp-2 transition-colors">
                {src.title || src.uri}
              </p>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
              <span>Mở liên kết</span>
              <ExternalLink size={12} aria-hidden="true" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
