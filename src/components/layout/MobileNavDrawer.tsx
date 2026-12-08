import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { AppMode } from "../../types";
import { PRIMARY_NAV_ITEMS } from "./navConfig";

interface MobileNavDrawerProps {
  isOpen: boolean;
  mode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  onCloseDrawer: () => void;
}

export function MobileNavDrawer({
  isOpen,
  mode,
  onSelectMode,
  onCloseDrawer,
}: MobileNavDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseDrawer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onCloseDrawer]);

  if (!isOpen) return null;

  return (
    <div
      className="md:hidden fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Menu điều hướng"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
        onClick={onCloseDrawer}
        aria-hidden="true"
      />

      <div className="relative w-80 max-w-[85vw] h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-base font-bold text-slate-900 dark:text-white">
            Danh mục học tập
          </span>
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Đóng menu điều hướng"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Điều hướng di động" className="flex-1 overflow-y-auto p-4 space-y-5">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.activeModes.includes(mode);

            if (item.children) {
              return (
                <div key={item.id} className="space-y-2">
                  <div className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <Icon size={14} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" />
                    <span>{item.label}</span>
                  </div>
                  <div className="space-y-1">
                    {item.children.map((sub) => {
                      const SubIcon = sub.icon;
                      const isSelected = mode === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            onSelectMode(sub.id);
                            onCloseDrawer();
                          }}
                          aria-current={isSelected ? "page" : undefined}
                          className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold"
                              : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <SubIcon
                              size={17}
                              aria-hidden="true"
                              className={
                                isSelected
                                  ? "text-indigo-600 dark:text-indigo-400 shrink-0"
                                  : "text-slate-500 dark:text-slate-400 shrink-0"
                              }
                            />
                            <div className="min-w-0">
                              <div className="text-sm truncate">{sub.title}</div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {sub.subtitle}
                              </div>
                            </div>
                          </div>
                          {isSelected && (
                            <Check
                              size={16}
                              aria-hidden="true"
                              className="text-indigo-600 dark:text-indigo-400 shrink-0"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.targetMode) {
                    onSelectMode(item.targetMode);
                  }
                  onCloseDrawer();
                }}
                aria-current={isActive ? "page" : undefined}
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  isActive
                    ? "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    size={18}
                    aria-hidden="true"
                    className={
                      isActive
                        ? "text-indigo-600 dark:text-indigo-400 shrink-0"
                        : "text-slate-500 dark:text-slate-400 shrink-0"
                    }
                  />
                  <span className="text-sm">{item.label}</span>
                </div>
                {isActive && (
                  <Check
                    size={16}
                    aria-hidden="true"
                    className="text-indigo-600 dark:text-indigo-400 shrink-0"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
