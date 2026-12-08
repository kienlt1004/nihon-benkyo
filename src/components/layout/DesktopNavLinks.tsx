import React from "react";
import { Check, ChevronDown } from "lucide-react";
import { AppMode } from "../../types";
import { PRIMARY_NAV_ITEMS } from "./navConfig";

interface DesktopNavLinksProps {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  openDropdownId: "vocab" | "ai" | null;
  onToggleDropdown: (id: "vocab" | "ai") => void;
  onCloseDropdowns: () => void;
  dropdownRefs: {
    vocab: React.RefObject<HTMLDivElement | null>;
    ai: React.RefObject<HTMLDivElement | null>;
  };
}

export function DesktopNavLinks({
  mode,
  setMode,
  openDropdownId,
  onToggleDropdown,
  onCloseDropdowns,
  dropdownRefs,
}: DesktopNavLinksProps) {
  return (
    <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-1 lg:gap-1.5">
      {PRIMARY_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.activeModes.includes(mode);

        if (item.children && (item.id === "vocab" || item.id === "ai")) {
          const dropdownId = item.id;
          const isOpen = openDropdownId === dropdownId;

          return (
            <div key={item.id} className="relative shrink-0" ref={dropdownRefs[dropdownId]}>
              <button
                type="button"
                onClick={() => onToggleDropdown(dropdownId)}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                className={`h-10 px-3.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors cursor-pointer ${
                  isActive
                    ? "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Icon
                  size={16}
                  aria-hidden="true"
                  className={
                    isActive
                      ? "text-indigo-600 dark:text-indigo-400 shrink-0"
                      : "text-slate-500 dark:text-slate-400 shrink-0"
                  }
                />
                <span>{item.label}</span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`transition-transform duration-150 shrink-0 ${
                    isOpen ? "rotate-180 text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                  }`}
                />
              </button>

              {isOpen && (
                <div
                  role="menu"
                  aria-label={item.label}
                  className="absolute left-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-2 z-50"
                >
                  <div className="space-y-1">
                    {item.children.map((sub) => {
                      const SubIcon = sub.icon;
                      const isSelected = mode === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMode(sub.id);
                            onCloseDropdowns();
                          }}
                          className={`w-full p-2.5 rounded-xl flex items-start gap-3 transition-colors text-left cursor-pointer ${
                            isSelected
                              ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          <div
                            className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                              isSelected
                                ? "bg-indigo-600 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400"
                            }`}
                          >
                            <SubIcon size={16} aria-hidden="true" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                                {sub.title}
                              </span>
                              {isSelected && (
                                <Check
                                  size={14}
                                  aria-hidden="true"
                                  className="text-indigo-600 dark:text-indigo-400 shrink-0"
                                />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
                              {sub.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.targetMode) {
                setMode(item.targetMode);
              }
              onCloseDropdowns();
            }}
            aria-current={isActive ? "page" : undefined}
            className={`h-10 px-3.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors cursor-pointer ${
              isActive
                ? "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-semibold"
                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Icon
              size={16}
              aria-hidden="true"
              className={
                isActive
                  ? "text-indigo-600 dark:text-indigo-400 shrink-0"
                  : "text-slate-500 dark:text-slate-400 shrink-0"
              }
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
