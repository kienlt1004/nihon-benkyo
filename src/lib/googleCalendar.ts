/**
 * Google Calendar API Service for JLPT N4 & N3 Study Scheduling
 * Scopes:
 * - https://www.googleapis.com/auth/calendar
 * - https://www.googleapis.com/auth/calendar.events
 */

export interface CalendarEventDateTime {
  dateTime?: string;
  date?: string;
  timeZone?: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: CalendarEventDateTime;
  end: CalendarEventDateTime;
  htmlLink?: string;
  colorId?: string;
  status?: string;
}

export interface CalendarEventInput {
  summary: string;
  description?: string;
  startDateTime: string; // ISO string
  endDateTime: string; // ISO string
  colorId?: string;
}

export interface StudySchedulePreset {
  id: string;
  title: string;
  category: "kanji" | "listening" | "soumatome" | "minna" | "review";
  durationMinutes: number;
  description: string;
  colorId: string; // Google Calendar color id (e.g. "1" lavender, "2" sage, "9" blueberry, "11" flamingo)
}

export const JLPT_STUDY_PRESETS: StudySchedulePreset[] = [
  {
    id: "preset_kanji_n3",
    title: "🎌 Học & Ôn Tập Hán Tự N3 (Đông Du 1200)",
    category: "kanji",
    durationMinutes: 45,
    description: "Luyện nhớ 20 Hán tự N3, tập viết kanji, âm On, âm Kun và tra cứu từ vựng ví dụ thực tế.",
    colorId: "9", // Blueberry
  },
  {
    id: "preset_soumatome_n3",
    title: "📖 Từ Vựng N3 Sou Matome (Goi)",
    category: "soumatome",
    durationMinutes: 35,
    description: "Học từ vựng và collocations theo ngày giáo trình Sou Matome N3 kèm lật thẻ Flashcard 3D và Quiz phản xạ.",
    colorId: "11", // Flamingo / Red
  },
  {
    id: "preset_listening_n4",
    title: "🎧 Luyện Nghe Chokai JLPT N4 (Đề 2021 & CD A)",
    category: "listening",
    durationMinutes: 60,
    description: "Luyện nghe đề thi Chokai N4 chính thức với audio đồng bộ, script hội thoại và 87 lưu ý bẫy nghe.",
    colorId: "2", // Sage / Green
  },
  {
    id: "preset_grammar_quiz",
    title: "✍️ Luyện Trắc Nghiệm Ngữ Pháp & Từ Vựng N4",
    category: "minna",
    durationMinutes: 30,
    description: "Làm bài thi trắc nghiệm phản xạ 4 lựa chọn, củng cố các cấu trúc câu dễ nhầm lẫn và lưu kết quả lên Firestore.",
    colorId: "5", // Yellow
  },
  {
    id: "preset_review_notes",
    title: "📝 Sổ Tay Ôn Tập Cá Nhân & Sửa Lỗi Sai",
    category: "review",
    durationMinutes: 30,
    description: "Đọc lại 6 phần cốt lõi: 13 câu sửa sai điển hình, bảng trợ từ, từ vựng theo cặp và checklist 8 nhóm.",
    colorId: "7", // Peacock / Cyan
  },
];

// In-memory access token cache (Per workspace skill: MUST NOT store token in localStorage)
let inMemoryAccessToken: string | null = null;

export function getCalendarAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setCalendarAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

/**
 * List upcoming events from user's primary Google Calendar
 */
export async function listUpcomingEvents(
  token: string,
  options?: { timeMin?: string; maxResults?: number }
): Promise<CalendarEvent[]> {
  const timeMin = options?.timeMin || new Date().toISOString();
  const maxResults = options?.maxResults || 40;

  const url = new URL("https://www.googleapis.com/calendar/v3/calendars/primary/events");
  url.searchParams.set("timeMin", timeMin);
  url.searchParams.set("singleEvents", "true");
  url.searchParams.set("orderBy", "startTime");
  url.searchParams.set("maxResults", String(maxResults));

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData?.error?.message || `Lỗi ${res.status}: Không thể tải sự kiện lịch`;
    throw new Error(message);
  }

  const data = await res.json();
  return (data.items || []) as CalendarEvent[];
}

/**
 * Create a new event on user's primary Google Calendar
 */
export async function createCalendarEvent(
  token: string,
  event: CalendarEventInput
): Promise<CalendarEvent> {
  const payload = {
    summary: event.summary,
    description: event.description || "Lịch học tiếng Nhật Nihongo N4 & N3",
    start: {
      dateTime: event.startDateTime,
    },
    end: {
      dateTime: event.endDateTime,
    },
    colorId: event.colorId || "9",
    reminders: {
      useDefault: false,
      overrides: [
        { method: "popup", minutes: 15 },
        { method: "popup", minutes: 5 },
      ],
    },
  };

  const res = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData?.error?.message || `Lỗi ${res.status}: Không thể tạo sự kiện lịch`;
    throw new Error(message);
  }

  return (await res.json()) as CalendarEvent;
}

/**
 * Delete an event from user's primary Google Calendar
 * Note: Must be preceded by explicit user confirmation in the UI
 */
export async function deleteCalendarEvent(
  token: string,
  eventId: string
): Promise<boolean> {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!res.ok && res.status !== 404 && res.status !== 410) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData?.error?.message || `Lỗi ${res.status}: Không thể xóa sự kiện lịch`;
    throw new Error(message);
  }

  return true;
}

/**
 * Update an existing calendar event
 */
export async function updateCalendarEvent(
  token: string,
  eventId: string,
  updates: Partial<CalendarEventInput>
): Promise<CalendarEvent> {
  const payload: Record<string, any> = {};
  if (updates.summary) payload.summary = updates.summary;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.startDateTime) payload.start = { dateTime: updates.startDateTime };
  if (updates.endDateTime) payload.end = { dateTime: updates.endDateTime };
  if (updates.colorId) payload.colorId = updates.colorId;

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData?.error?.message || `Lỗi ${res.status}: Không thể cập nhật sự kiện`;
    throw new Error(message);
  }

  return (await res.json()) as CalendarEvent;
}
