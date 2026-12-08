/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, Suspense } from "react";
import { n4Vocabulary } from "./data/vocabulary";
import { n4Grammar } from "./data/grammar";
import { AppMode } from "./types";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Navbar } from "./components/Navbar";

// Lazy-loaded views to reduce initial bundle by >80%
const ListView = React.lazy(() =>
  import("./components/ListView").then((m) => ({ default: m.ListView }))
);
const FlashcardView = React.lazy(() =>
  import("./components/FlashcardView").then((m) => ({ default: m.FlashcardView }))
);
const QuizView = React.lazy(() =>
  import("./components/QuizView").then((m) => ({ default: m.QuizView }))
);
const GrammarView = React.lazy(() =>
  import("./components/GrammarView").then((m) => ({ default: m.GrammarView }))
);
const AiSearchLookup = React.lazy(() =>
  import("./components/AiSearchLookup").then((m) => ({ default: m.AiSearchLookup }))
);
const LiveVoiceKaiwa = React.lazy(() =>
  import("./components/LiveVoiceKaiwa").then((m) => ({ default: m.LiveVoiceKaiwa }))
);
const KanjiLearningView = React.lazy(() =>
  import("./components/KanjiLearningView").then((m) => ({ default: m.KanjiLearningView }))
);
const CalendarScheduleView = React.lazy(() =>
  import("./components/CalendarScheduleView").then((m) => ({ default: m.CalendarScheduleView }))
);
const JlptVocabLearningView = React.lazy(() =>
  import("./components/JlptVocabLearningView").then((m) => ({ default: m.JlptVocabLearningView }))
);

function ViewLoadingSkeleton() {
  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xs animate-pulse space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          <div className="h-3.5 w-72 bg-slate-100 dark:bg-slate-800/60 rounded-md"></div>
        </div>
        <div className="h-8 w-24 bg-slate-100 dark:bg-slate-800 rounded-xl"></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200/50 dark:border-slate-800"></div>
        ))}
      </div>
      <div className="h-64 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200/60 dark:border-slate-800 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-7 h-7 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">Đang tải học phần...</p>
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

  // Filter data based on selected lesson
  const filteredData =
    selectedLesson === "all"
      ? n4Vocabulary
      : n4Vocabulary.filter((item) => item.lesson === selectedLesson);

  const lessons = Array.from(
    new Set(n4Vocabulary.map((item) => item.lesson)),
  ).sort((a, b) => a - b);

  const handleLookupWord = (word: string) => {
    setLookupTargetWord(word);
    setMode("ai-search");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-100 dark:selection:bg-indigo-900/60 selection:text-indigo-900 dark:selection:text-indigo-200 transition-colors duration-200">
      <Navbar
        mode={mode}
        setMode={setMode}
        selectedLesson={selectedLesson}
        setSelectedLesson={setSelectedLesson}
        lessons={lessons}
        onOpenWordLookup={handleLookupWord}
      />

      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        {/* Section title & Subtext */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-h-[52px]">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {mode === "list" &&
                (selectedLesson === "all"
                  ? "Tất cả từ vựng N4"
                  : selectedLesson === 35
                  ? "Từ vựng N4 - Đề 30 (Dora Nihongo)"
                  : `Từ vựng N4 - Bài ${selectedLesson}`)}
              {mode === "flashcard" && "Học Thẻ Ghi Nhớ (Flashcards)"}
              {mode === "quiz" && "Luyện Thi Trắc Nghiệm N4"}
              {mode === "grammar" && "Tổng hợp Ngữ Pháp JLPT N5–N4–N3"}
              {mode === "kanji" && "Hán Tự & Từ Vựng N3 (Đông Du 1200 • Kanji Sơ Trung Cấp)"}
              {mode === "vocab-jlpt" && "Tổng Hợp Từ Vựng JLPT N5–N4–N3 & Sou Matome"}
              {mode === "calendar" && "Lịch Học JLPT & Đồng Bộ Google Calendar"}
              {mode === "ai-search" && "Tra Cứu Chuyên Sâu (Google Search Grounding)"}
              {mode === "live-voice" && "Luyện Đàm Thoại Trực Tiếp (Gemini 3.8 Live)"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {mode === "list" &&
                `Hiển thị ${filteredData.length} từ vựng. Đã thuộc ${masteredWordIds.length} từ, đã lưu ${starredWordIds.length} từ.`}
              {mode === "flashcard" &&
                "Lật thẻ ghi nhớ từ vựng, âm Hán Việt và ví dụ câu thực tế."}
              {mode === "quiz" &&
                "Luyện phản xạ chọn đáp án đúng. Kết quả được tự động lưu lên Firestore Cloud."}
              {mode === "grammar" &&
                "671 cấu trúc ngữ pháp N5–N4–N3 kèm giải thích, cách dùng, lỗi hay sai, so sánh và chuyên đề trọng tâm N4."}
              {mode === "kanji" &&
                "Học toàn diện 1,264 Hán tự 1200, 402 chữ Kanji Sơ Trung Cấp, 100 chữ trọng tâm và 293 từ vựng N3. Lưu trữ trực tiếp trên Cloud Firestore."}
              {mode === "vocab-jlpt" &&
                "Kho từ vựng N5–N4–N3 tích hợp giáo trình Sou Matome N3 (Tuần/Ngày, Nhập/Xuất JSON/CSV), lọc từ loại, tự ⇄ tha động từ, Flashcard và Quiz."}
              {mode === "calendar" &&
                "Lên lịch học tự động nhắc nhở trước 15 phút trên Google Calendar, hỗ trợ preset 1-chạm cho Hán tự N3, Từ vựng Sou Matome và Ngữ pháp."}
              {mode === "ai-search" &&
                "Được hỗ trợ bởi Gemini 3.5 Flash đối chiếu dữ liệu web tiếng Nhật thực tế qua Google Search."}
              {mode === "live-voice" &&
                "Trò chuyện 2 chiều bằng giọng nói theo thời gian thực với Sakura-sensei qua Live API."}
            </p>
          </div>

          {/* Consistent Global Progress Badge */}
          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Đã thuộc: <strong className="text-emerald-700 dark:text-emerald-400">{masteredWordIds.length}</strong></span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span>Đã lưu: <strong className="text-amber-700 dark:text-amber-400">{starredWordIds.length}</strong></span>
            </div>
          </div>
        </div>

        {/* View Switcher Container with Suspense Fallback */}
        <div className="w-full min-h-[540px]">
          <Suspense fallback={<ViewLoadingSkeleton />}>
            {mode === "list" && (
              <ListView data={filteredData} onLookupWord={handleLookupWord} />
            )}
            {mode === "flashcard" && (
              <FlashcardView data={filteredData} onLookupWord={handleLookupWord} />
            )}
            {mode === "quiz" && (
              <QuizView
                data={filteredData}
                selectedLesson={selectedLesson}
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
