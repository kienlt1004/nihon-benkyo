import {
  Award,
  CheckCircle2,
  Cloud,
  Database,
  Edit3,
  Grid,
  ImageIcon,
  Layers,
  Lightbulb,
  RefreshCw,
  X,
} from "lucide-react";
import { KanjiSyncStats } from "../../services/firestoreSync";
import { DatasetTab, KanjiViewMode } from "./kanjiTypes";

interface KanjiHeaderTabsProps {
  datasetTab: DatasetTab;
  onSelectDatasetTab: (tab: DatasetTab) => void;
  viewMode: KanjiViewMode;
  onSelectViewMode: (mode: KanjiViewMode) => void;
  isAdmin: boolean;
  syncStats: KanjiSyncStats | null;
  isSyncing: boolean;
  syncProgress: { text: string; percent: number } | null;
  syncSuccessToast: { written: number; skipped: number } | null;
  onDismissToast: () => void;
  onOpenCronModal: () => void;
  onSyncToFirestore: () => void;
  onOpenOriginalModal: () => void;
}

const DATASET_CARDS: {
  id: DatasetTab;
  title: string;
  meta: string;
  subtitle: string;
}[] = [
  {
    id: "100_kanji",
    title: "100 Kanji Trọng Tâm",
    meta: "100 chữ",
    subtitle: "10 cột × 10 hàng · N4 lên N3",
  },
  {
    id: "kanji_402",
    title: "Kanji 初中級 (402 chữ)",
    meta: "402 chữ",
    subtitle: "41 hàng · Bảng in 初中級",
  },
  {
    id: "hantu_1200",
    title: "Hán Tự 1200",
    meta: "1,264 mục",
    subtitle: "57 bộ thủ & 1,207 Hán tự",
  },
  {
    id: "vocab_n3",
    title: "Từ vựng đời sống & Bài 1",
    meta: "293 từ",
    subtitle: "5 chủ đề gia đình & Bài 1",
  },
];

export function KanjiHeaderTabs({
  datasetTab,
  onSelectDatasetTab,
  viewMode,
  onSelectViewMode,
  isAdmin,
  syncStats,
  isSyncing,
  syncProgress,
  syncSuccessToast,
  onDismissToast,
  onOpenCronModal,
  onSyncToFirestore,
  onOpenOriginalModal,
}: KanjiHeaderTabsProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 md:p-6 border border-slate-200 dark:border-slate-800 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Giáo trình Đông Du &amp; N3
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5 tabular-nums">
            Học Hán Tự Đa Phương Thức (1,959 mục)
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
            <Cloud size={14} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
            <span>
              Firestore:{" "}
              <strong className="text-slate-900 dark:text-white">
                {syncStats
                  ? syncStats.kanji1200InFirestore + syncStats.kanjiIntermediateInFirestore
                  : "1,666"}
              </strong>{" "}
              chữ Hán
            </span>
          </div>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={onOpenCronModal}
                className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
              >
                <Database size={13} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
                <span>Đồng bộ Server</span>
              </button>

              <button
                type="button"
                onClick={onSyncToFirestore}
                disabled={isSyncing}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                  isSyncing
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white"
                }`}
              >
                <RefreshCw size={13} aria-hidden="true" className={isSyncing ? "animate-spin" : ""} />
                <span>{isSyncing ? "Đang đồng bộ..." : "Đồng bộ Firestore"}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {syncProgress && (
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-xl space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-indigo-900 dark:text-indigo-200 tabular-nums">
            <span>{syncProgress.text}</span>
            <span>{syncProgress.percent}%</span>
          </div>
          <div className="w-full h-2 bg-indigo-200/70 dark:bg-indigo-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
              style={{ width: `${syncProgress.percent}%` }}
            />
          </div>
        </div>
      )}

      {syncSuccessToast && (
        <div
          role="status"
          className="p-3 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-xl flex items-center justify-between text-xs text-indigo-900 dark:text-indigo-200 font-medium"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 size={16} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400 shrink-0" />
            {syncSuccessToast.written > 0
              ? `Đã ghi ${syncSuccessToast.written} mục thay đổi lên Firestore (bỏ qua ${syncSuccessToast.skipped} mục không đổi).`
              : `Dữ liệu Firestore đã mới nhất (0 ghi mới, bỏ qua ${syncSuccessToast.skipped} mục).`}
          </span>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Đóng thông báo"
            className="p-1 text-indigo-700 dark:text-indigo-300 hover:text-indigo-950 dark:hover:text-white cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-2">
          Chọn tập dữ liệu học
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {DATASET_CARDS.map((card) => {
            const isSelected = datasetTab === card.id;
            return (
              <button
                key={card.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectDatasetTab(card.id)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-600 text-indigo-950 dark:text-indigo-100"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{card.title}</span>
                  <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums shrink-0">
                    {card.meta}
                  </span>
                </div>
                <span className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                  {card.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4 flex-wrap gap-3">
        <div
          role="tablist"
          aria-label="Chế độ học Hán tự"
          className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto max-w-full"
        >
          {(
            [
              { id: "grid", label: "Ma trận & Danh sách", icon: Grid },
              { id: "flashcard", label: "Flashcard", icon: Layers },
              { id: "writing", label: "Tập viết", icon: Edit3 },
              { id: "quiz", label: "Trắc nghiệm", icon: Award },
              { id: "guide", label: "Bí kíp ghi nhớ", icon: Lightbulb },
            ] as const
          ).map((modeBtn) => {
            const Icon = modeBtn.icon;
            const active = viewMode === modeBtn.id;
            return (
              <button
                key={modeBtn.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectViewMode(modeBtn.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  active
                    ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{modeBtn.label}</span>
              </button>
            );
          })}
        </div>

        {datasetTab === "100_kanji" && (
          <button
            type="button"
            onClick={onOpenOriginalModal}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ImageIcon size={14} aria-hidden="true" />
            <span>Đối chiếu tờ giấy gốc</span>
          </button>
        )}
      </div>
    </div>
  );
}
