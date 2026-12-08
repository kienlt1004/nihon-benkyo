/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, Suspense } from "react";
import { n4Vocabulary } from "./data/vocabulary";
import { n4Grammar } from "./data/grammar";
import { AppMode } from "./types";
import { AuthProvider, useAuth } from "./features/auth/AuthContext";
import { ThemeProvider } from "./features/auth/ThemeContext";
import { Navbar } from "./components/layout/Navbar";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";

const ListView = React.lazy(() =>
  import("./features/vocabulary/ListView").then((m) => ({ default: m.ListView }))
);
const FlashcardView = React.lazy(() =>
  import("./features/vocabulary/FlashcardView").then((m) => ({ default: m.FlashcardView }))
);
const QuizView = React.lazy(() =>
  import("./features/vocabulary/QuizView").then((m) => ({ default: m.QuizView }))
);
const GrammarView = React.lazy(() =>
  import("./features/grammar/GrammarView").then((m) => ({ default: m.GrammarView }))
);
const AiSearchLookup = React.lazy(() =>
  import("./features/ai/AiSearchLookup").then((m) => ({ default: m.AiSearchLookup }))
);
const LiveVoiceKaiwa = React.lazy(() =>
  import("./features/ai/LiveVoiceKaiwa").then((m) => ({ default: m.LiveVoiceKaiwa }))
);
const KanjiLearningView = React.lazy(() =>
  import("./features/kanji/KanjiLearningView").then((m) => ({ default: m.KanjiLearningView }))
);
const CalendarScheduleView = React.lazy(() =>
  import("./features/schedule/CalendarScheduleView").then((m) => ({
    default: m.CalendarScheduleView,
  }))
);
const JlptVocabLearningView = React.lazy(() =>
  import("./features/vocabulary/JlptVocabLearningView").then((m) => ({
    default: m.JlptVocabLearningView,
  }))
);

function ViewLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 animate-pulse space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded-md" />
          <div className="h-3.5 w-72 bg-slate-100 dark:bg-slate-800/60 rounded-md" />
        </div>
        <div className="h-9 w-28 bg-slate-100 dark:bg-slate-800 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-20 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-800"
          />
        ))}
      </div>
      <div className="h-64 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200/60 dark:border-slate-800 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-7 h-7 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Đang tải học phần...
          </p>
        </div>
      </div>
    </div>
  );
}

function MainApp() {
  const [mode, setMode] = useState<AppMode>("list");
  const [selectedLesson, setSelectedLesson] = useState<number | "all">("all");
  const [lookupTargetWord, setLookupTargetWord] = useState<string>("");

  const { starredWordIds, masteredWordIds } = useAuth();

  const filteredData =
    selectedLesson === "all"
      ? n4Vocabulary
      : n4Vocabulary.filter((item) => item.lesson === selectedLesson);

  const lessons = Array.from(new Set(n4Vocabulary.map((item) => item.lesson))).sort(
    (a, b) => a - b
  );

  const starredSet = new Set(starredWordIds);
  const masteredSet = new Set(masteredWordIds);
  const lessonMasteredCount = filteredData.reduce(
    (acc, item) => (masteredSet.has(String(item.id)) ? acc + 1 : acc),
    0
  );
  const lessonStarredCount = filteredData.reduce(
    (acc, item) => (starredSet.has(String(item.id)) ? acc + 1 : acc),
    0
  );

  const isN4LessonMode = mode === "list" || mode === "flashcard" || mode === "quiz";
  const displayedMastered = isN4LessonMode ? lessonMasteredCount : masteredWordIds.length;
  const displayedStarred = isN4LessonMode ? lessonStarredCount : starredWordIds.length;

  const handleLookupWord = (word: string) => {
    setLookupTargetWord(word);
    setMode("ai-search");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900/60 selection:text-indigo-900 dark:selection:text-indigo-200 transition-colors duration-200">
      <Navbar mode={mode} setMode={setMode} />

      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-h-[52px]">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {mode === "list" &&
                (selectedLesson === "all"
                  ? "Tất cả từ vựng N4"
                  : selectedLesson === 35
                  ? "Từ vựng N4 — Đề 30 (Dora)"
                  : `Từ vựng N4 — Bài ${selectedLesson}`)}
              {mode === "flashcard" && "Thẻ ghi nhớ từ vựng N4"}
              {mode === "quiz" && "Trắc nghiệm từ vựng N4"}
              {mode === "grammar" && "Ngữ pháp JLPT N5–N4–N3"}
              {mode === "kanji" && "Hán tự & Từ vựng N3 (Đông Du)"}
              {mode === "vocab-jlpt" && "Kho từ vựng JLPT N5–N4–N3 & Sou Matome"}
              {mode === "calendar" && "Lịch học JLPT & Google Calendar"}
              {mode === "ai-search" && "Tra cứu AI (Google Search Grounding)"}
              {mode === "live-voice" && "Luyện đàm thoại trực tiếp"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
              {mode === "list" &&
                `${filteredData.length} từ vựng trong phạm vi đang chọn · Đã thuộc ${lessonMasteredCount} · Đã lưu ${lessonStarredCount}`}
              {mode === "flashcard" &&
                "Lật thẻ ghi nhớ từ vựng, âm Hán Việt và ví dụ minh họa."}
              {mode === "quiz" &&
                "Luyện phản xạ chọn đáp án đúng và lưu lịch sử làm bài."}
              {mode === "grammar" &&
                "671 cấu trúc ngữ pháp N5–N4–N3 kèm giải thích, cách dùng, lỗi hay sai và so sánh."}
              {mode === "kanji" &&
                "Hán tự 1200, Kanji Sơ Trung Cấp, 100 chữ trọng tâm và từ vựng N3."}
              {mode === "vocab-jlpt" &&
                "Kho từ vựng N5–N4–N3 tích hợp giáo trình Sou Matome N3 (Tuần/Ngày, Nhập/Xuất JSON/CSV)."}
              {mode === "calendar" &&
                "Lên lịch học nhắc nhở trước 15 phút trên Google Calendar."}
              {mode === "ai-search" &&
                "Phân tích nghĩa, sắc thái và ví dụ thực tế với Google Search Grounding."}
              {mode === "live-voice" &&
                "Trò chuyện giọng nói 2 chiều theo thời gian thực với Sakura-sensei."}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center shrink-0 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
            <span>
              Đã thuộc:{" "}
              <strong className="text-indigo-700 dark:text-indigo-400 font-semibold">
                {displayedMastered}
              </strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              |
            </span>
            <span>
              Đã lưu:{" "}
              <strong className="text-indigo-700 dark:text-indigo-400 font-semibold">
                {displayedStarred}
              </strong>
            </span>
          </div>
        </div>

        <div className="w-full min-h-[540px]">
          <ErrorBoundary resetKey={mode}>
            <Suspense fallback={<ViewLoadingSkeleton />}>
              {mode === "list" && (
                <ListView
                  data={filteredData}
                  selectedLesson={selectedLesson}
                  onSelectLesson={setSelectedLesson}
                  lessons={lessons}
                  onLookupWord={handleLookupWord}
                />
              )}
              {mode === "flashcard" && (
                <FlashcardView
                  data={filteredData}
                  selectedLesson={selectedLesson}
                  onSelectLesson={setSelectedLesson}
                  lessons={lessons}
                  onLookupWord={handleLookupWord}
                />
              )}
              {mode === "quiz" && (
                <QuizView
                  data={filteredData}
                  selectedLesson={selectedLesson}
                  onSelectLesson={setSelectedLesson}
                  lessons={lessons}
                  onLookupWord={handleLookupWord}
                />
              )}
              {mode === "grammar" && (
                <GrammarView
                  data={n4Grammar}
                  onLookupGrammar={(st) => handleLookupWord(`Giải thích ngữ pháp N4: ${st}`)}
                />
              )}
              {mode === "kanji" && <KanjiLearningView />}
              {mode === "vocab-jlpt" && (
                <JlptVocabLearningView onLookupWord={handleLookupWord} />
              )}
              {mode === "calendar" && <CalendarScheduleView />}
              {mode === "ai-search" && (
                <AiSearchLookup
                  initialWord={lookupTargetWord}
                  onClearInitial={() => setLookupTargetWord("")}
                />
              )}
              {mode === "live-voice" && <LiveVoiceKaiwa />}
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
