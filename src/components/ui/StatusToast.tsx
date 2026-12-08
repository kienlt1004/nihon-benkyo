import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface StatusToastProps {
  variant: "success" | "error";
  message: string;
  onDismiss?: () => void;
}

export function StatusToast({ variant, message, onDismiss }: StatusToastProps) {
  const isError = variant === "error";
  return (
    <div
      className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-xs animate-in fade-in ${
        isError
          ? "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300"
          : "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
      }`}
    >
      <div className="flex items-center gap-2">
        {isError ? (
          <AlertCircle size={18} className="shrink-0 text-red-600 dark:text-red-400" />
        ) : (
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
        )}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng thông báo"
          className={`p-1 cursor-pointer ${
            isError
              ? "text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-200"
              : "text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-200"
          }`}
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
