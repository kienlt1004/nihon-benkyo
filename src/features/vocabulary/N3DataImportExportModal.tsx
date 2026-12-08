import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CloudUpload,
  Database,
  Download,
  FileText,
  Upload,
  X,
} from "lucide-react";
import { TuVungN3SouMatomeItem } from "../../data/tuVungN3SouMatome";
import { pushN3SouMatomeDataToFirestore } from "../../services/firestoreSync";
import {
  mergeAndDeduplicate,
  MergeResult,
  ParseResult,
  parseRawVocabText,
} from "../../services/vocabDataParser";
import { useAuth } from "../auth/AuthContext";
import { ImportMergePreview } from "./ImportMergePreview";
import { N3ImportExportBody } from "./N3ImportExportBody";
import { SAMPLE_CSV, SAMPLE_JSON } from "./vocabSamples";

interface N3DataImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentItems: TuVungN3SouMatomeItem[];
  onMergeSuccess: (
    mergedItems: TuVungN3SouMatomeItem[],
    syncStats: { added: number; updated: number }
  ) => void;
  onResetToDefault: () => void;
  isCustomized: boolean;
}

export function N3DataImportExportModal({
  isOpen,
  onClose,
  currentItems,
  onMergeSuccess,
  onResetToDefault,
  isCustomized,
}: N3DataImportExportModalProps) {
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<"upload" | "paste" | "export">("upload");
  const [rawText, setRawText] = useState("");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [mergePreview, setMergePreview] = useState<MergeResult | null>(null);
  const [autoSyncFirestore, setAutoSyncFirestore] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmingReset, setConfirmingReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleProcessInput = (content: string, fileName?: string) => {
    setErrorMessage("");
    if (fileName) setSelectedFileName(fileName);
    setRawText(content);

    if (!content.trim()) {
      setParseResult(null);
      setMergePreview(null);
      return;
    }

    const res = parseRawVocabText(content);
    setParseResult(res);

    if (res.success && res.items.length > 0) {
      setMergePreview(mergeAndDeduplicate(currentItems, res.items));
    } else {
      setMergePreview(null);
      if (res.error) setErrorMessage(res.error);
    }
  };

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = typeof event.target?.result === "string" ? event.target.result : "";
      handleProcessInput(content, file.name);
    };
    reader.onerror = () => {
      setErrorMessage("Không thể đọc tệp. Vui lòng thử lại hoặc dán trực tiếp nội dung.");
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) readFile(file);
  };

  const handleInsertSample = (type: "json" | "csv") => {
    if (type === "json") {
      handleProcessInput(SAMPLE_JSON, "sample_n3_vocab.json");
    } else {
      handleProcessInput(SAMPLE_CSV, "sample_n3_vocab.csv");
    }
  };

  const handleConfirmMerge = async () => {
    if (!mergePreview || mergePreview.mergedList.length === 0) return;

    setIsSyncing(true);
    setSyncStatusMsg("Đang lưu trữ dữ liệu vào bộ nhớ ứng dụng...");

    const newMergedList = mergePreview.mergedList;
    const stats = {
      added: mergePreview.addedCount,
      updated: mergePreview.updatedCount,
    };

    try {
      if (isAdmin && autoSyncFirestore) {
        setSyncStatusMsg(`Đang đồng bộ ${newMergedList.length} từ vựng lên Cloud Firestore...`);
        await pushN3SouMatomeDataToFirestore(newMergedList, (text) => {
          setSyncStatusMsg(text);
        });
      }
      onMergeSuccess(newMergedList, stats);
    } catch (err: unknown) {
      console.error("Firestore sync error:", err);
      onMergeSuccess(newMergedList, stats);
    } finally {
      setIsSyncing(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl max-w-2xl w-full my-auto overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Database size={18} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Nhập & Xuất Dữ Liệu Từ Vựng N3
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Kho hiện tại: {currentItems.length} từ</span>
                <span>·</span>
                <span>Tự động khử trùng lặp</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Đóng hộp thoại nhập xuất dữ liệu"
            className="w-10 h-10 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2">
          {(
            [
              { id: "upload", label: "Tải Tệp (JSON/CSV)", icon: Upload },
              { id: "paste", label: "Dán Văn Bản", icon: FileText },
              { id: "export", label: "Xuất Dữ Liệu", icon: Download },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setConfirmingReset(false);
                }}
                className={`flex-1 min-h-[44px] py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          <N3ImportExportBody
            activeTab={activeTab}
            selectedFileName={selectedFileName}
            rawText={rawText}
            currentItems={currentItems}
            isCustomized={isCustomized}
            confirmingReset={confirmingReset}
            fileInputRef={fileInputRef}
            onDrop={handleDrop}
            onFileChange={handleFileChange}
            onProcessInput={handleProcessInput}
            onInsertSample={handleInsertSample}
            onSetConfirmingReset={setConfirmingReset}
            onResetToDefault={onResetToDefault}
            onCloseModal={onClose}
          />

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertTriangle size={16} className="text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {mergePreview && (
            <ImportMergePreview
              parseResult={parseResult}
              mergePreview={mergePreview}
              isAdmin={isAdmin}
              autoSyncFirestore={autoSyncFirestore}
              onToggleAutoSync={setAutoSyncFirestore}
            />
          )}
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="text-xs text-slate-500 dark:text-slate-400 w-full sm:w-auto text-center sm:text-left">
            {isSyncing ? (
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold animate-pulse flex items-center gap-1.5">
                <CloudUpload size={15} />
                <span>{syncStatusMsg || "Đang đồng bộ..."}</span>
              </span>
            ) : (
              <span>Định dạng hỗ trợ: JSON hoặc CSV</span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              disabled={isSyncing}
              className="flex-1 sm:flex-none min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              Đóng
            </button>

            {mergePreview && mergePreview.mergedList.length > 0 && (
              <button
                onClick={handleConfirmMerge}
                disabled={isSyncing}
                className="flex-1 sm:flex-none min-h-[48px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 size={16} />
                <span>Xác nhận ghép ({mergePreview.totalAfter} từ)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
