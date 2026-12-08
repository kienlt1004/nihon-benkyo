import { useEffect } from "react";
import { X } from "lucide-react";

interface OriginalGridModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OriginalGridModal({ isOpen, onClose }: OriginalGridModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Đối chiếu bảng in gốc 100 chữ Hán Tự Đông Du"
      className="fixed inset-0 bg-slate-950/75 backdrop-blur-[1px] z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Đối chiếu bảng in gốc Trường Đông Du (漢字・初中級)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Bảng 100 chữ Hán Sơ Trung Cấp (10 cột × 10 hàng)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ảnh đối chiếu"
            className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
          <img
            src="/grid_zoomed.png"
            alt="Bảng in 100 chữ Hán Tự Đông Du"
            className="max-w-full max-h-[70vh] rounded-xl border border-slate-200 dark:border-slate-800 object-contain"
          />
        </div>
      </div>
    </div>
  );
}
