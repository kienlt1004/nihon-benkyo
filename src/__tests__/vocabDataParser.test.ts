import { describe, expect, it } from "vitest";
import type { TuVungN3SouMatomeItem } from "../data/tuVungN3SouMatome";
import {
  exportToCsv,
  exportToJson,
  mergeAndDeduplicate,
  parseRawVocabText,
} from "../services/vocabDataParser";

describe("vocabDataParser", () => {
  it("parses valid JSON arrays and wrapped JSON objects", () => {
    const arrayPayload = JSON.stringify([
      {
        japanese: "片付ける",
        hiragana: "かたづける",
        vietnamese: "Dọn dẹp",
        type: "verb",
        week: 1,
        day: 4,
      },
    ]);
    const res1 = parseRawVocabText(arrayPayload);
    expect(res1.success).toBe(true);
    expect(res1.totalParsed).toBe(1);
    expect(res1.items[0].japanese).toBe("片付ける");
    expect(res1.items[0].type).toBe("verb");

    const wrappedPayload = JSON.stringify({
      items: [
        {
          word: "乗り換える",
          reading: "のりかえる",
          meaning: "Đổi tàu",
          pos: "noun",
        },
      ],
    });
    const res2 = parseRawVocabText(wrappedPayload);
    expect(res2.success).toBe(true);
    expect(res2.items[0].japanese).toBe("乗り換える");
  });

  it("parses CSV with quoted commas and TSV text", () => {
    const csv = [
      "japanese,hiragana,vietnamese,category,type,week,day",
      '片付ける,かたづける,"Dọn dẹp, thu dọn",Việc nhà,Động từ,1,2',
    ].join("\n");

    const csvRes = parseRawVocabText(csv);
    expect(csvRes.success).toBe(true);
    expect(csvRes.items[0].vietnamese).toBe("Dọn dẹp, thu dọn");
    expect(csvRes.items[0].type).toBe("verb");

    const tsv = [
      "japanese\thiragana\tvietnamese",
      "屋上\tおくじょう\tsân thượng",
    ].join("\n");
    const tsvRes = parseRawVocabText(tsv);
    expect(tsvRes.success).toBe(true);
    expect(tsvRes.items[0].japanese).toBe("屋上");
  });

  it("handles empty or invalid input gracefully", () => {
    const emptyRes = parseRawVocabText("   ");
    expect(emptyRes.success).toBe(false);
    expect(emptyRes.items).toEqual([]);

    const badCsv = parseRawVocabText("only_header");
    expect(badCsv.success).toBe(false);
  });

  it("merges incoming items, fills missing fields without duplicating, and exports JSON/CSV", () => {
    const existing: TuVungN3SouMatomeItem[] = [
      {
        id: "sm_1",
        stt: 1,
        week: 1,
        weekTitle: "Tuần 1",
        day: 1,
        dayTitle: "Ngày 1",
        category: "Từ vựng nhập thêm",
        japanese: "屋上",
        hiragana: "おくじょう",
        vietnamese: "Sân thượng",
        type: "noun",
      },
    ];

    const incoming: TuVungN3SouMatomeItem[] = [
      {
        id: "sm_new_1",
        stt: 1,
        week: 1,
        weekTitle: "Tuần 1",
        day: 1,
        dayTitle: "Ngày 1",
        category: "Nhà cửa",
        japanese: "屋上",
        hiragana: "おくじょう",
        vietnamese: "Sân thượng",
        type: "noun",
        exampleSentence: "屋上で昼ご飯を食べる。",
        exampleMeaning: "Ăn trưa trên sân thượng.",
      },
      {
        id: "sm_new_2",
        stt: 2,
        week: 2,
        weekTitle: "Tuần 2",
        day: 1,
        dayTitle: "Ngày 1",
        category: "Giao thông",
        japanese: "改札",
        hiragana: "かいさつ",
        vietnamese: "Cổng soát vé",
        type: "noun",
      },
    ];

    const mergeResult = mergeAndDeduplicate(existing, incoming);
    expect(mergeResult.totalBefore).toBe(1);
    expect(mergeResult.totalAfter).toBe(2);
    expect(mergeResult.addedCount).toBe(1);
    expect(mergeResult.updatedCount).toBe(1);
    expect(mergeResult.mergedList[0].exampleSentence).toBe("屋上で昼ご飯を食べる。");

    const jsonOut = exportToJson(mergeResult.mergedList);
    expect(JSON.parse(jsonOut)).toHaveLength(2);

    const csvOut = exportToCsv(mergeResult.mergedList);
    expect(csvOut).toContain('"屋上"');
    expect(csvOut).toContain('"改札"');
  });
});
