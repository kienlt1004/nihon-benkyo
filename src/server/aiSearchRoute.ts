import type { Express, Response } from "express";
import { getErrorMessage } from "../utils/errorMessage";
import {
  aiRateLimitMiddleware,
  AuthenticatedRequest,
  requireAuth,
} from "./authMiddleware";
import { getGenAI } from "./geminiClient";

const MAX_QUERY_LEN = 500;
const MAX_WORD_LEN = 120;
const MAX_CONTEXT_LEN = 500;

export function registerAiSearchRoute(app: Express): void {
  app.post(
    "/api/ai/search-lookup",
    requireAuth,
    aiRateLimitMiddleware,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = (req.body || {}) as {
          query?: unknown;
          word?: unknown;
          context?: unknown;
        };

        if (body.query !== undefined && typeof body.query !== "string") {
          res.status(400).json({ error: "Tham số query không hợp lệ." });
          return;
        }
        if (body.word !== undefined && typeof body.word !== "string") {
          res.status(400).json({ error: "Tham số word không hợp lệ." });
          return;
        }
        if (body.context !== undefined && typeof body.context !== "string") {
          res.status(400).json({ error: "Tham số context không hợp lệ." });
          return;
        }

        const cleanQuery = (body.query || "").trim();
        const cleanWord = (body.word || "").trim();
        const cleanContext = (body.context || "").trim();

        if (!cleanQuery && !cleanWord) {
          res.status(400).json({ error: "Tham số tìm kiếm query hoặc word là bắt buộc." });
          return;
        }
        if (cleanQuery.length > MAX_QUERY_LEN) {
          res.status(400).json({
            error: `Câu hỏi tìm kiếm không được vượt quá ${MAX_QUERY_LEN} ký tự.`,
          });
          return;
        }
        if (cleanWord.length > MAX_WORD_LEN) {
          res.status(400).json({
            error: `Từ cần tra cứu không được vượt quá ${MAX_WORD_LEN} ký tự.`,
          });
          return;
        }
        if (cleanContext.length > MAX_CONTEXT_LEN) {
          res.status(400).json({
            error: `Ngữ cảnh bổ sung không được vượt quá ${MAX_CONTEXT_LEN} ký tự.`,
          });
          return;
        }

        const promptText = cleanQuery
          ? cleanQuery
          : `Tra cứu thông tin chính xác và cập nhật nhất về từ vựng / ngữ pháp tiếng Nhật N4: "${cleanWord}".
Hãy giải thích:
1. Ý nghĩa chính xác, âm Hán Việt (nếu có), và cách phát âm/Furigana.
2. Các ví dụ câu thực tế chuẩn người bản xứ Nhật Bản hiện đại.
3. Cách phân biệt với các từ/mẫu câu gần nghĩa hay dễ nhầm lẫn trong kỳ thi JLPT N4.
4. Lưu ý văn hóa hoặc sắc thái khi giao tiếp đời thường.
${cleanContext ? `Ngữ cảnh bổ sung: ${cleanContext}` : ""}`;

        const ai = getGenAI();
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptText,
          config: {
            systemInstruction:
              "Bạn là Sensei tiếng Nhật N4 chuyên nghiệp, tận tâm và uyên bác. Bạn sử dụng công cụ Google Search để đảm bảo mọi kiến thức, ví dụ câu và phân tích ngữ nghĩa đều chân thực, chuẩn xác theo tiếng Nhật đời sống hiện đại. Trình bày rõ ràng, dễ hiểu bằng tiếng Việt và tiếng Nhật.",
            tools: [{ googleSearch: {} }],
          },
        });

        const text = response.text || "";
        const rawChunks =
          response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources: { title: string; uri: string }[] = [];

        for (const chunk of rawChunks) {
          if (chunk.web?.uri) {
            sources.push({
              title: chunk.web.title || chunk.web.uri,
              uri: chunk.web.uri,
            });
          }
        }

        const uniqueSources = sources.filter(
          (item, index, self) =>
            index === self.findIndex((s) => s.uri === item.uri)
        );

        res.json({
          answer: text,
          sources: uniqueSources,
        });
      } catch (error: unknown) {
        console.error("Lỗi Google Search Grounding:", error);
        res.status(500).json({
          error: getErrorMessage(error, "Không thể thực hiện tra cứu với Google Search."),
        });
      }
    }
  );
}
