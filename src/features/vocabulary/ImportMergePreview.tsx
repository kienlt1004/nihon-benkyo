import { TuVungN3SouMatomeItem } from "../../data/tuVungN3SouMatome";
import { MergeResult, ParseResult } from "../../services/vocabDataParser";

interface ImportMergePreviewProps {
  parseResult: ParseResult | null;
  mergePreview: MergeResult;
  isAdmin: boolean;
  autoSyncFirestore: boolean;
  onToggleAutoSync: (checked: boolean) => void;
}

export function ImportMergePreview({
  parseResult,
  mergePreview,
  isAdmin,
  autoSyncFirestore,
  onToggleAutoSync,
}: ImportMergePreviewProps) {
  const previewItems: TuVungN3SouMatomeItem[] = parseResult?.items.slice(0, 5) ?? [];

  return (
    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Kết quả phân tích dữ liệu
        </span>
        <span className="text-xs text-indigo-700 dark:text-indigo-400 font-semibold">
          {mergePreview.totalBefore} từ ➔ {mergePreview.totalAfter} từ
        </span>
      </div>

      {/* Stats badges */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Đọc được</div>
          <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
            {parseResult?.totalParsed || 0}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50">
          <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Thêm mới</div>
          <div className="text-sm sm:text-base font-black text-emerald-800 dark:text-emerald-300 mt-0.5">
            +{mergePreview.addedCount}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50">
          <div className="text-xs text-amber-700 dark:text-amber-400 font-medium">Cập nhật trùng</div>
          <div className="text-sm sm:text-base font-black text-amber-800 dark:text-amber-300 mt-0.5">
            {mergePreview.updatedCount}
          </div>
        </div>
      </div>

      {/* Preview items list */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Xem trước 5 từ đầu tiên:
        </div>
        <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
          {previewItems.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    {item.japanese}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{item.hiragana}</span>
                  <span className="text-[10px] text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded">
                    {item.type}
                  </span>
                </div>
                <div className="text-slate-600 dark:text-slate-300 truncate mt-0.5">
                  {item.vietnamese}
                </div>
                {item.exampleSentence && (
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                    Ví dụ: {item.exampleSentence}
                  </div>
                )}
              </div>

              <div className="text-right shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
                T{item.week}-N{item.day}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Firestore sync toggle (Admin only) */}
      {isAdmin && (
        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={autoSyncFirestore}
            onChange={(e) => onToggleAutoSync(e.target.checked)}
            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
          />
          <div className="text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              Tự động đồng bộ lên Cloud Firestore
            </span>
            <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
              Lưu trữ vĩnh viễn trên database để truy cập từ các thiết bị khác
            </span>
          </div>
        </label>
      )}
    </div>
  );
}
