# Nihongo N4 — Ứng dụng ôn luyện tiếng Nhật JLPT N5–N4–N3

Ứng dụng học tiếng Nhật toàn diện (Minna no Nihongo N4, từ vựng & ngữ pháp tổng hợp N5–N4–N3, Sou Matome N3, Hán tự N3, Lịch học Google Calendar và Trợ lý AI Gemini).

## Công nghệ sử dụng

- **Frontend:** React 19, TypeScript (`strict`), Vite 6, Tailwind CSS v4, Lucide Icons
- **Backend:** Express 4, WebSocket (`ws`), `firebase-admin`, `@google/genai`
- **Database & Auth:** Firebase Authentication + Cloud Firestore (phân quyền qua custom claim `admin`)
- **Testing & CI:** Vitest, `tsc --noEmit`, GitHub Actions

## Cấu trúc thư mục chính

```text
src/
├── components/
│   ├── layout/        # Navbar, DesktopNavLinks, MobileNavDrawer, UserProfileDropdown
│   └── ui/            # SearchInput, PaginationBar, StatusToast, GoogleLogoSvg
├── data/              # Dữ liệu từ vựng, ngữ pháp, Hán tự và loader JSON
├── features/
│   ├── ai/            # Tra cứu AI (Gemini Search Grounding) & Live Voice Kaiwa
│   ├── auth/          # AuthContext, ThemeContext, FirestoreSyncModal
│   ├── grammar/       # Ngữ pháp N5-N4-N3, Trọng tâm N4, Đề 30, So sánh
│   ├── kanji/         # Học Hán tự đa phương thức (Grid, Flashcard, Viết, Quiz)
│   ├── schedule/      # Đồng bộ lịch học với Google Calendar
│   └── vocabulary/    # Từ vựng Minna N4, Flashcard, Quiz & Từ vựng N5-N3
├── hooks/             # usePagination, useLocalStorageSet, useJapaneseSpeech, ...
├── server/            # Rate limiter, Firebase Auth middleware, AI & WebSocket handlers
├── services/          # Firebase client/admin, Firestore diff sync, CSV/JSON parser
└── __tests__/         # Vitest unit tests (lọc dữ liệu, tiến độ học, parser)
```

## Cài đặt & chạy dự án

1. Cài đặt phụ thuộc (chỉ dùng `npm`):

```bash
npm install
```

2. Cấu hình biến môi trường (tạo file `.env` dựa trên `.env.example`):

```env
GEMINI_API_KEY=your_gemini_api_key
# Tùy chọn khi chạy ngoài AI Studio / Google Cloud ADC:
# FIREBASE_SERVICE_ACCOUNT_JSON={...}
```

3. Chạy môi trường development (cổng `3000`):

```bash
npm run dev
```

4. Kiểm tra chất lượng code, test và build production:

```bash
npm run lint
npm test
npm run build
```

## Thiết lập quyền Admin Firestore

Các thao tác ghi dữ liệu học lên Firestore và route `/api/sync/*` yêu cầu Firebase custom claim `admin: true` (kèm email đã xác minh). Sử dụng script:

```bash
npx tsx scripts/set-admin-claim.ts kienle4456@gmail.com
```
