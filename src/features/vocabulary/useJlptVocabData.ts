import { useEffect, useState } from "react";
import { JlptVocabItem, loadTongHopVocab } from "../../data/tongHopLoader";
import {
  tuVungN3SouMatomeData,
  TuVungN3SouMatomeItem,
} from "../../data/tuVungN3SouMatome";
import { getErrorMessage } from "../../utils/errorMessage";
import {
  clearSouMatomeItems,
  readSouMatomeItems,
  saveSouMatomeItems,
} from "./souMatomeStorage";

export function useJlptVocabData() {
  const [baseItems, setBaseItems] = useState<JlptVocabItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [souMatomeItems, setSouMatomeItems] = useState<TuVungN3SouMatomeItem[]>(
    () => readSouMatomeItems()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveSouMatomeItems(souMatomeItems);
  }, [souMatomeItems]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadTongHopVocab()
      .then((data) => {
        if (!active) return;
        setBaseItems(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(getErrorMessage(err, "Lỗi tải dữ liệu"));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleMergeSuccess = (
    merged: TuVungN3SouMatomeItem[],
    stats: { added: number; updated: number }
  ) => {
    setSouMatomeItems(merged);
    setToastMessage(
      `Đã ghép thành công vào kho N3 Sou Matome: +${stats.added} từ mới, ${stats.updated} từ cập nhật!`
    );
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleResetToDefault = () => {
    setSouMatomeItems(tuVungN3SouMatomeData);
    clearSouMatomeItems();
    setToastMessage("Đã khôi phục về 415 từ Sou Matome N3 gốc.");
    setTimeout(() => setToastMessage(null), 4000);
  };

  return {
    baseItems,
    loading,
    loadError,
    souMatomeItems,
    isSouMatomeCustomized: souMatomeItems.length !== tuVungN3SouMatomeData.length,
    toastMessage,
    dismissToast: () => setToastMessage(null),
    handleMergeSuccess,
    handleResetToDefault,
  };
}
