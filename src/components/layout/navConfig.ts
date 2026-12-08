import {
  BookOpen,
  Bot,
  Calendar,
  CheckSquare,
  Database,
  FileText,
  Grid,
  Layers,
  LucideIcon,
  Radio,
  Sparkles,
} from "lucide-react";
import { n4Vocabulary } from "../../data/vocabulary";
import { AppMode } from "../../types";

export interface NavSubItem {
  id: AppMode;
  title: string;
  subtitle: string;
  icon: LucideIcon;
}

export interface PrimaryNavItem {
  id: "vocab" | "kanji" | "grammar" | "calendar" | "ai";
  label: string;
  icon: LucideIcon;
  targetMode?: AppMode;
  activeModes: AppMode[];
  children?: NavSubItem[];
}

export const PRIMARY_NAV_ITEMS: PrimaryNavItem[] = [
  {
    id: "vocab",
    label: "Từ vựng",
    icon: BookOpen,
    activeModes: ["list", "flashcard", "quiz", "vocab-jlpt"],
    children: [
      {
        id: "list",
        title: "Danh sách từ vựng N4",
        subtitle: `${n4Vocabulary.length} từ theo bài học & đề 30`,
        icon: BookOpen,
      },
      {
        id: "flashcard",
        title: "Thẻ Flashcards N4",
        subtitle: "Lật thẻ ôn tập phản xạ từ & nghĩa",
        icon: Layers,
      },
      {
        id: "quiz",
        title: "Trắc nghiệm N4",
        subtitle: "Đề 30 Dora & luyện tập theo bài",
        icon: CheckSquare,
      },
      {
        id: "vocab-jlpt",
        title: "Kho từ vựng N5–N3",
        subtitle: "Từ vựng JLPT & giáo trình Sou Matome N3",
        icon: Database,
      },
    ],
  },
  {
    id: "kanji",
    label: "Hán tự",
    icon: Grid,
    targetMode: "kanji",
    activeModes: ["kanji"],
  },
  {
    id: "grammar",
    label: "Ngữ pháp",
    icon: FileText,
    targetMode: "grammar",
    activeModes: ["grammar"],
  },
  {
    id: "calendar",
    label: "Lịch học",
    icon: Calendar,
    targetMode: "calendar",
    activeModes: ["calendar"],
  },
  {
    id: "ai",
    label: "AI",
    icon: Bot,
    activeModes: ["ai-search", "live-voice"],
    children: [
      {
        id: "ai-search",
        title: "Tra cứu AI",
        subtitle: "Google Search Grounding & ngữ cảnh",
        icon: Sparkles,
      },
      {
        id: "live-voice",
        title: "Luyện Kaiwa Live",
        subtitle: "Đàm thoại thoại 2 chiều với Sakura-sensei",
        icon: Radio,
      },
    ],
  },
];
