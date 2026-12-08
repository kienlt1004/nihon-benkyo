import React from "react";
import { UploadCloud } from "lucide-react";
import type { SyncStats } from "../../services/firestoreSync";
import { n4Vocabulary } from "../../data/vocabulary";

interface SyncVocabTabProps {
  stats: SyncStats | null;
  isSyncing: boolean;
  onSyncVocab: () => void;
}

export const SyncVocabTab: React.FC<SyncVocabTabProps> = ({
  stats,
  isSyncing,
  onSyncVocab,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 shadow-2xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Collection: <code className="text-indigo-600 dark:text-indigo-400 font-bold">vocabulary</code>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {stats ? stats.vocabCountInFirestore : "—"}
            </span>
            <span className="text-xs text-slate-400">
              / {stats ? stats.localVocabCount : n4Vocabulary.length} từ
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 shadow-2xs">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Collection: <code className="text-indigo-600 dark:text-indigo-400 font-bold">grammar</code>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {stats ? stats.grammarCountInFirestore : "—"}
            </span>
            <span className="text-xs text-slate-400">
              / {stats ? stats.localGrammarCount : 30} cấu trúc
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={onSyncVocab}
        disabled={isSyncing}
        className="w-full py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <UploadCloud size={14} />
        <span>Đồng bộ riêng phần Từ Vựng & Ngữ Pháp lên Firestore</span>
      </button>
    </div>
  );
};
