import { TuVungN3SouMatomeItem } from "../data/tuVungN3SouMatome";

export function normalizeVocabKey(str: string | undefined): string {
  if (!str) return "";
  return str.trim().toLowerCase().replace(/[\s\u3000]+/g, " ");
}

function extractFieldValue(obj: Record<string, unknown>, possibleKeys: string[]): unknown {
  const objKeys = Object.keys(obj);
  for (const pKey of possibleKeys) {
    const pKeyNorm = pKey.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (const actualKey of objKeys) {
      const actualNorm = actualKey.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (actualNorm === pKeyNorm) {
        return obj[actualKey];
      }
    }
  }
  return undefined;
}

function normalizeWordType(rawType: unknown): "noun" | "verb" | "adj" | "phrase" | "adverb" {
  if (!rawType) return "noun";
  const str = String(rawType).toLowerCase().trim();
  if (str.includes("verb") || str.includes("động từ") || str.includes("dong tu")) return "verb";
  if (
    str.includes("adj") ||
    str.includes("tính từ") ||
    str.includes("tinh tu") ||
    str.includes("い") ||
    str.includes("な")
  ) {
    return "adj";
  }
  if (str.includes("adv") || str.includes("phó từ") || str.includes("pho tu")) return "adverb";
  if (str.includes("phrase") || str.includes("cụm") || str.includes("cum")) return "phrase";
  return "noun";
}

export function parseCsvRows(csvText: string): string[][] {
  const cleanText = csvText.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!cleanText) return [];

  const firstLine = cleanText.split("\n")[0] || "";
  let delimiter = ",";
  if (firstLine.includes("\t") && !firstLine.includes(",")) delimiter = "\t";
  else if (firstLine.includes(";") && !firstLine.includes(",")) delimiter = ";";

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (char === "\n" && !inQuotes) {
      currentRow.push(currentField.trim());
      if (currentRow.some((f) => f.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = "";
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((f) => f.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export function convertRawToItem(
  raw: Record<string, unknown>,
  index: number
): TuVungN3SouMatomeItem | null {
  const japanese =
    extractFieldValue(raw, [
      "japanese",
      "kanji",
      "word",
      "tuvung",
      "tu_vung",
      "tieng_nhat",
      "nhat",
      "vocabulary",
      "term",
      "expression",
    ]) || "";

  const hiragana =
    extractFieldValue(raw, [
      "hiragana",
      "reading",
      "furigana",
      "cachdoc",
      "cach_doc",
      "am_doc",
      "kana",
      "romaji",
    ]) || "";

  const vietnamese =
    extractFieldValue(raw, [
      "vietnamese",
      "meaning",
      "dich",
      "dich_nghia",
      "nghia",
      "y_nghia",
      "viet",
      "definition",
      "translation",
    ]) || "";

  if (!String(japanese).trim() && !String(hiragana).trim()) {
    return null;
  }

  const finalJapanese = String(japanese || hiragana).trim();
  const finalHiragana = String(hiragana || japanese).trim();
  const finalVietnamese = String(vietnamese || "").trim();

  const rawWeek = extractFieldValue(raw, ["week", "tuan", "weeknumber"]);
  const rawDay = extractFieldValue(raw, ["day", "ngay", "daynumber"]);
  const weekNum = typeof rawWeek === "number" ? rawWeek : parseInt(String(rawWeek || 1), 10) || 1;
  const dayNum = typeof rawDay === "number" ? rawDay : parseInt(String(rawDay || 1), 10) || 1;

  const category =
    extractFieldValue(raw, ["category", "topic", "chude", "chu_de", "nhom", "phan_loai"]) ||
    "Từ vựng nhập thêm";

  const weekTitle =
    extractFieldValue(raw, ["weektitle", "ten_tuan", "tuan_title"]) ||
    `Tuần ${weekNum}: Mở rộng N3`;

  const dayTitle =
    extractFieldValue(raw, ["daytitle", "ten_ngay", "ngay_title"]) ||
    `Ngày ${dayNum}: Từ vựng bổ sung`;

  const type = normalizeWordType(extractFieldValue(raw, ["type", "tuloai", "tu_loai", "pos"]));

  const exampleSentence =
    extractFieldValue(raw, ["examplesentence", "example", "sentence", "vidu", "vi_du", "cau_vidu"]) || "";

  const exampleMeaning =
    extractFieldValue(raw, [
      "examplemeaning",
      "nghia_vidu",
      "dich_vidu",
      "nghia_cau",
      "sentence_meaning",
    ]) || "";

  const id =
    raw.id ||
    `n3sm_import_${Date.now()}_${index + 1}_${Math.random().toString(36).substring(2, 7)}`;

  return {
    id: String(id),
    stt: typeof raw.stt === "number" ? raw.stt : index + 1,
    week: weekNum,
    weekTitle: String(weekTitle),
    day: dayNum,
    dayTitle: String(dayTitle),
    category: String(category),
    japanese: finalJapanese,
    hiragana: finalHiragana,
    vietnamese: finalVietnamese,
    type,
    exampleSentence: exampleSentence ? String(exampleSentence).trim() : undefined,
    exampleMeaning: exampleMeaning ? String(exampleMeaning).trim() : undefined,
  };
}
