import React from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { TuVungN3SouMatomeItem } from "../../data/tuVungN3SouMatome";
import { downloadFile, exportToCsv, exportToJson } from "../../services/vocabDataParser";

interface N3ImportExportBodyProps {
  activeTab: "upload" | "paste" | "export";
  selectedFileName: string;
  rawText: string;
  currentItems: TuVungN3SouMatomeItem[];
  isCustomized: boolean;
  confirmingReset: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onProcessInput: (content: string, fileName?: string) => void;
  onInsertSample: (type: "json" | "csv") => void;
  onSetConfirmingReset: (val: boolean) => void;
  onResetToDefault: () => void;
  onCloseModal: () => void;
}

export function N3ImportExportBody({
  activeTab,
  selectedFileName,
  rawText,
  currentItems,
  isCustomized,
  confirmingReset,
  fileInputRef,
  onDrop,
  onFileChange,
  onProcessInput,
  onInsertSample,
  onSetConfirmingReset,
  onResetToDefault,
  onCloseModal,
}: N3ImportExportBodyProps) {
  if (activeTab === "upload") {
    return (
      <div className="space-y-4">
        <div
          role="button"
          tabIndex={0}
          aria-label="Tải tệp JSON hoặc CSV"
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className="border-2 border-dashed border-indigo-200 dark:border-indigo-900/60 hover:border-indigo-500 rounded-2xl p-6 sm:p-8 text-center bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 transition-all cursor-pointer flex flex-col items-center justify-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 border border-indigo-100 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs mb-3">
            <Upload size={24} />
          </div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {selectedFileName ? (
              <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">
                {selectedFileName}
              </span>
            ) : (
              "Kéo thả tệp JSON hoặc CSV vào đây"
            )}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Hoặc bấm để chọn tệp từ thiết bị của bạn (.json, .csv, .txt)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv,.txt"
            className="hidden"
            onChange={onFileChange}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 flex-wrap gap-2">
          <span>Chưa có tệp sẵn?</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onInsertSample("json")}
              className="min-h-[36px] px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/60 cursor-pointer"
            >
              Xem mẫu JSON
            </button>
            <button
              onClick={() => onInsertSample("csv")}
              className="min-h-[36px] px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Xem mẫu CSV
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "paste") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Dán nội dung JSON hoặc CSV từ Claude Artifact:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onInsertSample("json")}
              className="px-2 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Dán mẫu JSON
            </button>
            <span>·</span>
            <button
              onClick={() => onInsertSample("csv")}
              className="px-2 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Dán mẫu CSV
            </button>
          </div>
        </div>

        <textarea
          value={rawText}
          onChange={(e) => onProcessInput(e.target.value)}
          placeholder='[ { "japanese": "屋上", "hiragana": "おくじょう", "vietnamese": "Sân thượng" } ]'
          rows={8}
          className="w-full p-3 font-mono text-xs bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 py-2">
      <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 space-y-2">
        <h3 className="text-sm font-black text-indigo-900 dark:text-indigo-200">
          Xuất dữ liệu toàn bộ {currentItems.length} từ vựng
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Tải xuống toàn bộ kho từ vựng N3 Sou Matome hiện tại về máy tính hoặc điện thoại
          dưới dạng tệp chuẩn, sẵn sàng tái sử dụng hoặc mở bằng Excel/Google Sheets.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() =>
            downloadFile(
              exportToJson(currentItems),
              `tu_vung_n3_soumatome_${Date.now()}.json`,
              "application/json"
            )
          }
          className="min-h-[48px] p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-indigo-50/40 dark:hover:bg-slate-800 text-left transition-all cursor-pointer flex items-center justify-between"
        >
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Xuất file JSON (.json)
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Dành cho lập trình & sao lưu
            </div>
          </div>
          <Download size={18} className="text-indigo-600 dark:text-indigo-400" />
        </button>

        <button
          onClick={() =>
            downloadFile(
              exportToCsv(currentItems),
              `tu_vung_n3_soumatome_${Date.now()}.csv`,
              "text/csv;charset=utf-8"
            )
          }
          className="min-h-[48px] p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-indigo-50/40 dark:hover:bg-slate-800 text-left transition-all cursor-pointer flex items-center justify-between"
        >
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Xuất file CSV (.csv)
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Mở trực tiếp trên Excel / Sheets
            </div>
          </div>
          <Download size={18} className="text-emerald-600 dark:text-emerald-400" />
        </button>
      </div>

      {isCustomized && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Bạn đang sử dụng kho từ vựng đã được mở rộng.
          </div>
          {confirmingReset ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSetConfirmingReset(false)}
                className="min-h-[36px] px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  onResetToDefault();
                  onSetConfirmingReset(false);
                  onCloseModal();
                }}
                className="min-h-[36px] px-3 py-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
              >
                Xác nhận khôi phục 415 từ
              </button>
            </div>
          ) : (
            <button
              onClick={() => onSetConfirmingReset(true)}
              className="min-h-[40px] px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Khôi phục 415 từ gốc</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
