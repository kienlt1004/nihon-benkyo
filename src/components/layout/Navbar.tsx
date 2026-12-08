import { useEffect, useRef, useState } from "react";
import { BookOpen, Menu, X } from "lucide-react";
import { AppMode } from "../../types";
import { useAuth } from "../../features/auth/AuthContext";
import { FirestoreSyncModal } from "../../features/auth/FirestoreSyncModal";
import { useTheme } from "../../features/auth/ThemeContext";
import { DesktopNavLinks } from "./DesktopNavLinks";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { UserProfileDropdown } from "./UserProfileDropdown";

interface NavbarProps {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
}

export function Navbar({ mode, setMode }: NavbarProps) {
  const { user, isAdmin, signInWithGoogle, signOutUser, starredWordIds, masteredWordIds } =
    useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [syncModalTab, setSyncModalTab] = useState<"vocab" | "cron" | "billing">("vocab");

  const [openDropdownId, setOpenDropdownId] = useState<"vocab" | "ai" | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const vocabRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (openDropdownId === "vocab" && vocabRef.current && !vocabRef.current.contains(target)) {
        setOpenDropdownId(null);
      }
      if (openDropdownId === "ai" && aiRef.current && !aiRef.current.contains(target)) {
        setOpenDropdownId(null);
      }
      if (userRef.current && !userRef.current.contains(target)) {
        setShowUserDropdown(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenDropdownId(null);
        setShowUserDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdownId]);

  const handleToggleDropdown = (id: "vocab" | "ai") => {
    setOpenDropdownId((prev) => (prev === id ? null : id));
    setShowUserDropdown(false);
  };

  return (
    <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMode("list")}
          aria-label="Trang chủ Nihongo N4"
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap cursor-pointer rounded-xl py-1 pr-2 text-left"
        >
          <div className="bg-indigo-600 text-white p-2 rounded-xl shrink-0">
            <BookOpen size={18} aria-hidden="true" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            Nihongo N4
          </span>
        </button>

        <DesktopNavLinks
          mode={mode}
          setMode={setMode}
          openDropdownId={openDropdownId}
          onToggleDropdown={handleToggleDropdown}
          onCloseDropdowns={() => setOpenDropdownId(null)}
          dropdownRefs={{ vocab: vocabRef, ai: aiRef }}
        />

        <div className="flex items-center gap-2 shrink-0">
          <UserProfileDropdown
            user={user}
            isAdmin={isAdmin}
            isDark={isDark}
            onToggleTheme={toggleTheme}
            starredCount={starredWordIds.length}
            masteredCount={masteredWordIds.length}
            isOpen={showUserDropdown}
            menuRef={userRef}
            onToggle={() => {
              setShowUserDropdown((v) => !v);
              setOpenDropdownId(null);
            }}
            onClose={() => setShowUserDropdown(false)}
            onSignIn={signInWithGoogle}
            onSignOut={signOutUser}
            onOpenSyncTab={(tab) => {
              setSyncModalTab(tab);
              setShowSyncModal(true);
            }}
          />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            className="md:hidden h-10 w-10 flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <MobileNavDrawer
        isOpen={mobileMenuOpen}
        mode={mode}
        onSelectMode={setMode}
        onCloseDrawer={() => setMobileMenuOpen(false)}
      />

      {isAdmin && (
        <FirestoreSyncModal
          isOpen={showSyncModal}
          defaultTab={syncModalTab}
          onClose={() => setShowSyncModal(false)}
        />
      )}
    </header>
  );
}
