import { TuVungN3SouMatomeItem } from "../data/tuVungN3SouMatome";
import { getErrorMessage } from "../utils/errorMessage";
import {
  convertRawToItem,
  normalizeVocabKey,
  parseCsvRows,
} from "./csvParser";

export { convertRawToItem };

export interface ParseResult {
  success: boolean;
  items: TuVungN3SouMatomeItem[];
  error?: string;
  totalParsed: number;
}

export interface MergeResult {
  mergedList: TuVungN3SouMatomeItem[];
  addedCount: number;
  updatedCount: number;
  totalBefore: number;
  totalAfter: number;
}

export function parseRawVocabText(text: string): ParseResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      success: false,
      items: [],
      error: "Dữ liệu trống, vui lòng chọn file hoặc dán nội dung.",
      totalParsed: 0,
    };
  }

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const parsedJson: unknown = JSON.parse(trimmed);
      let rawArray: unknown[] = [];

      if (Array.isArray(parsedJson)) {
        rawArray = parsedJson;
      } else if (typeof parsedJson === "object" && parsedJson !== null) {
        const record = parsedJson as Record<string, unknown>;
        const arrayProp = Object.values(record).find((val) => Array.isArray(val));
        rawArray = Array.isArray(arrayProp) ? arrayProp : [parsedJson];
      }

      const items: TuVungN3SouMatomeItem[] = [];
      rawArray.forEach((itemObj, idx) => {
        if (typeof itemObj === "object" && itemObj !== null) {
          const item = convertRawToItem(itemObj as Record<string, unknown>, idx);
          if (item) items.push(item);
        }
      });

      if (items.length === 0) {
        return {
          success: false,
          items: [],
          error: "Không tìm thấy cấu trúc từ vựng hợp lệ trong tệp JSON.",
          totalParsed: 0,
        };
      }

      return { success: true, items, totalParsed: items.length };
    } catch {
      // Fall through to CSV parser if JSON parsing fails
    }
  }

  try {
    const rows = parseCsvRows(trimmed);
    if (rows.length < 2) {
      return {
        success: false,
        items: [],
        error: "Tệp CSV cần ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu.",
        totalParsed: 0,
      };
    }

    const headers = rows[0].map((h) => h.trim());
    const items: TuVungN3SouMatomeItem[] = [];

    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      if (row.length === 0 || row.every((c) => !c.trim())) continue;

      const rowObj: Record<string, string> = {};
      headers.forEach((header, colIdx) => {
        rowObj[header] = row[colIdx] ?? "";
      });

      const item = convertRawToItem(rowObj, items.length);
      if (item) items.push(item);
    }

    if (items.length === 0) {
      return {
        success: false,
        items: [],
        error: "Không trích xuất được từ vựng hợp lệ nào từ tệp CSV.",
        totalParsed: 0,
      };
    }

    return { success: true, items, totalParsed: items.length };
  } catch (err: unknown) {
    return {
      success: false,
      items: [],
      error: `Lỗi đọc dữ liệu: ${getErrorMessage(err, "Không thể phân tích định dạng")}`,
      totalParsed: 0,
    };
  }
}

export function mergeAndDeduplicate(
  existingItems: TuVungN3SouMatomeItem[],
  incomingItems: TuVungN3SouMatomeItem[]
): MergeResult {
  const existingMap = new Map<string, { item: TuVungN3SouMatomeItem; index: number }>();

  existingItems.forEach((item, index) => {
    const key = `${normalizeVocabKey(item.japanese)}___${normalizeVocabKey(item.hiragana)}`;
    existingMap.set(key, { item, index });
    const jpKey = normalizeVocabKey(item.japanese);
    if (!existingMap.has(jpKey)) {
      existingMap.set(jpKey, { item, index });
    }
  });

  const merged = existingItems.map((it) => ({ ...it }));
  let addedCount = 0;
  let updatedCount = 0;

  incomingItems.forEach((incItem) => {
    const keyWithHira = `${normalizeVocabKey(incItem.japanese)}___${normalizeVocabKey(incItem.hiragana)}`;
    const keyJpOnly = normalizeVocabKey(incItem.japanese);

    const existingMatch = existingMap.get(keyWithHira) || existingMap.get(keyJpOnly);

    if (existingMatch) {
      const target = merged[existingMatch.index];
      let hasUpdate = false;

      if (!target.vietnamese && incItem.vietnamese) {
        target.vietnamese = incItem.vietnamese;
        hasUpdate = true;
      }
      if (!target.exampleSentence && incItem.exampleSentence) {
        target.exampleSentence = incItem.exampleSentence;
        hasUpdate = true;
      }
      if (!target.exampleMeaning && incItem.exampleMeaning) {
        target.exampleMeaning = incItem.exampleMeaning;
        hasUpdate = true;
      }
      if ((!target.category || target.category === "Từ vựng nhập thêm") && incItem.category) {
        target.category = incItem.category;
        hasUpdate = true;
      }

      if (hasUpdate) updatedCount++;
    } else {
      const newItem: TuVungN3SouMatomeItem = {
        ...incItem,
        stt: merged.length + 1,
      };
      merged.push(newItem);
      existingMap.set(keyWithHira, { item: newItem, index: merged.length - 1 });
      addedCount++;
    }
  });

  return {
    mergedList: merged,
    addedCount,
    updatedCount,
    totalBefore: existingItems.length,
    totalAfter: merged.length,
  };
}

export function exportToJson(items: TuVungN3SouMatomeItem[]): string {
  return JSON.stringify(items, null, 2);
}

export function exportToCsv(items: TuVungN3SouMatomeItem[]): string {
  const headers = [
    "STT",
    "Tuần",
    "Tiêu đề tuần",
    "Ngày",
    "Tiêu đề ngày",
    "Chủ đề",
    "Tiếng Nhật",
    "Hiragana",
    "Nghĩa tiếng Việt",
    "Từ loại",
    "Ví dụ tiếng Nhật",
    "Dịch nghĩa ví dụ",
  ];

  const escapeCsv = (val: string | number | undefined | null): string => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = items.map((it) => [
    escapeCsv(it.stt),
    escapeCsv(it.week),
    escapeCsv(it.weekTitle),
    escapeCsv(it.day),
    escapeCsv(it.dayTitle),
    escapeCsv(it.category),
    escapeCsv(it.japanese),
    escapeCsv(it.hiragana),
    escapeCsv(it.vietnamese),
    escapeCsv(it.type),
    escapeCsv(it.exampleSentence || ""),
    escapeCsv(it.exampleMeaning || ""),
  ]);

  return [headers.map(escapeCsv).join(","), ...rows.map((r) => r.join(","))].join("\r\n");
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
