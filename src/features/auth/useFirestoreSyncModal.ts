import { useCallback, useEffect, useState } from "react";
import {
  getFirestoreDataCounts,
  pushAllDataToFirestore,
  SyncStats,
} from "../../services/firestoreSync";
import type { CronState } from "../../services/serverSyncState";
import { getErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "./AuthContext";

export type SyncModalTab = "vocab" | "cron" | "billing";

function resolveTab(defaultTab: SyncModalTab | "all"): SyncModalTab {
  if (defaultTab === "billing") return "billing";
  if (defaultTab === "cron") return "cron";
  return "vocab";
}

export function useFirestoreSyncModal(
  isOpen: boolean,
  defaultTab: SyncModalTab | "all"
) {
  const { isAdmin, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<SyncModalTab>(() => resolveTab(defaultTab));
  const [stats, setStats] = useState<SyncStats | null>(null);
  const [cronStatus, setCronStatus] = useState<CronState | null>(null);

  const [isLoadingCounts, setIsLoadingCounts] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [syncResultSummary, setSyncResultSummary] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await getIdToken();
    if (!token) {
      throw new Error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
    }
    return { Authorization: `Bearer ${token}` };
  }, [getIdToken]);

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return;
    setIsLoadingCounts(true);
    setErrorMessage(null);
    try {
      const vData = await getFirestoreDataCounts();
      setStats(vData);

      try {
        const headers = await getAuthHeaders();
        const cronRes = await fetch("/api/sync/cron-status", { headers });
        if (cronRes.ok) {
          const cronData = (await cronRes.json()) as CronState;
          setCronStatus(cronData);
        }
      } catch (cronErr) {
        console.warn("Could not fetch cron status:", cronErr);
      }
    } catch (err: unknown) {
      console.error(err);
      setErrorMessage(getErrorMessage(err, "Không thể tải số liệu từ Firestore"));
    } finally {
      setIsLoadingCounts(false);
    }
  }, [getAuthHeaders, isAdmin]);

  useEffect(() => {
    if (isOpen && isAdmin) {
      setActiveTab(resolveTab(defaultTab));
      fetchStats();
      setSyncResultSummary(null);
      setSyncProgress(0);
      setProgressMessage("");
      setErrorMessage(null);
    }
  }, [isOpen, isAdmin, defaultTab, fetchStats]);

  const handleSyncVocab = async () => {
    setIsSyncing(true);
    setErrorMessage(null);
    setSyncResultSummary(null);
    setSyncProgress(0);
    setProgressMessage("Đang kiểm tra dữ liệu thay đổi trên Cloud Firestore...");

    try {
      const res = await pushAllDataToFirestore((msg, pct) => {
        setProgressMessage(msg);
        setSyncProgress(pct);
      });
      const written = res.uploadedWords + res.uploadedGrammar;
      setSyncResultSummary(
        written > 0
          ? `Đã ghi ${res.uploadedWords} từ vựng và ${res.uploadedGrammar} ngữ pháp (bỏ qua ${res.skippedCount} mục không đổi).`
          : `Dữ liệu đã đồng bộ sẵn — 0 mục được ghi (bỏ qua ${res.skippedCount} mục không đổi).`
      );
      await fetchStats();
    } catch (err: unknown) {
      console.error("Lỗi đồng bộ:", err);
      setErrorMessage(
        getErrorMessage(err, "Có lỗi xảy ra trong quá trình ghi dữ liệu lên Firestore.")
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleTriggerServerCron = async () => {
    setIsSyncing(true);
    setErrorMessage(null);
    setSyncResultSummary(null);
    setSyncProgress(25);
    setProgressMessage("Đang chạy đồng bộ thủ công trên server Express (bỏ qua mục không đổi)...");

    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/sync/trigger", { method: "POST", headers });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        stats?: { totalItemsCount?: number; skippedCount?: number };
      };
      if (!res.ok) {
        throw new Error(data.error || "Server sync failed");
      }
      const written = Number(data?.stats?.totalItemsCount ?? 0);
      const skipped = Number(data?.stats?.skippedCount ?? 0);
      setSyncProgress(100);
      setProgressMessage("Đồng bộ thủ công trên server hoàn tất!");
      setSyncResultSummary(
        written > 0
          ? `Server đã ghi ${written} mục thay đổi lên Firestore (bỏ qua ${skipped} mục không đổi).`
          : `Dữ liệu server đã khớp Firestore — 0 mục được ghi (bỏ qua ${skipped} mục không đổi).`
      );
      await fetchStats();
    } catch (err: unknown) {
      console.error("Lỗi đồng bộ server:", err);
      setErrorMessage(getErrorMessage(err, "Không thể đồng bộ dữ liệu trên server."));
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    isAdmin,
    activeTab,
    setActiveTab,
    stats,
    cronStatus,
    isLoadingCounts,
    isSyncing,
    syncProgress,
    progressMessage,
    syncResultSummary,
    errorMessage,
    fetchStats,
    handleSyncVocab,
    handleTriggerServerCron,
  };
}
