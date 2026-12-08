import type http from "http";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { getAdminAuth } from "../services/firebaseAdmin";
import { getErrorCode, getErrorMessage } from "../utils/errorMessage";
import { getGenAI } from "./geminiClient";
import { createRateLimiter } from "./rateLimiter";

type LiveSession = Awaited<ReturnType<GoogleGenAI["live"]["connect"]>>;

interface LiveIncomingPayload {
  type?: unknown;
  token?: unknown;
  audio?: unknown;
  text?: unknown;
}

const liveVoiceConnectLimiter = createRateLimiter(10, 5 * 60_000);
const activeLiveSessionsByUid = new Map<string, number>();
const MAX_CONCURRENT_LIVE_SESSIONS_PER_USER = 2;
const MAX_LIVE_TEXT_LEN = 2000;
const MAX_LIVE_AUDIO_BASE64_LEN = 65536;

export function attachLiveVoiceWebSocket(server: http.Server): void {
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 256 * 1024,
  });

  server.on("upgrade", (request, socket, head) => {
    const url = new URL(request.url || "", `http://${request.headers.host || "localhost"}`);
    if (url.pathname === "/api/live-voice") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else if (url.pathname.startsWith("/api/")) {
      socket.destroy();
    }
  });

  wss.on("connection", (clientWs: WebSocket) => {
    let session: LiveSession | null = null;
    let isClosed = false;
    let authenticatedUid: string | null = null;
    let sessionCounted = false;

    const cleanupSession = () => {
      if (isClosed) return;
      isClosed = true;
      if (sessionCounted && authenticatedUid) {
        const current = activeLiveSessionsByUid.get(authenticatedUid) || 0;
        if (current <= 1) {
          activeLiveSessionsByUid.delete(authenticatedUid);
        } else {
          activeLiveSessionsByUid.set(authenticatedUid, current - 1);
        }
        sessionCounted = false;
      }
      if (session) {
        try {
          session.close();
        } catch {
          // ignore
        }
        session = null;
      }
    };

    const authTimeout = setTimeout(() => {
      if (!authenticatedUid && clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: "Hết thời gian xác thực kết nối Live." }));
        clientWs.close(4001, "Auth timeout");
      }
    }, 5000);

    const textMsgLimiter = createRateLimiter(30, 60_000);

    clientWs.on("message", async (raw) => {
      if (isClosed) return;

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw.toString());
      } catch {
        return;
      }

      if (!parsed || typeof parsed !== "object") return;
      const payload = parsed as LiveIncomingPayload;

      if (!authenticatedUid) {
        if (payload.type !== "auth" || typeof payload.token !== "string" || !payload.token.trim()) {
          clientWs.send(
            JSON.stringify({ error: "Vui lòng đăng nhập để sử dụng Luyện Kaiwa trực tiếp." })
          );
          clientWs.close(4001, "Unauthorized");
          return;
        }

        clearTimeout(authTimeout);

        try {
          const decoded = await getAdminAuth().verifyIdToken(payload.token.trim());
          authenticatedUid = decoded.uid;

          const rateCheck = liveVoiceConnectLimiter(authenticatedUid);
          if (!rateCheck.allowed) {
            clientWs.send(
              JSON.stringify({
                error: `Bạn đã mở quá nhiều phiên luyện nói. Vui lòng thử lại sau ${rateCheck.retryAfterSec} giây.`,
              })
            );
            clientWs.close(4029, "Rate limit exceeded");
            return;
          }

          const activeCount = activeLiveSessionsByUid.get(authenticatedUid) || 0;
          if (activeCount >= MAX_CONCURRENT_LIVE_SESSIONS_PER_USER) {
            clientWs.send(
              JSON.stringify({
                error:
                  "Bạn đang có quá nhiều phiên đàm thoại mở cùng lúc. Vui lòng đóng bớt trước khi kết nối mới.",
              })
            );
            clientWs.close(4029, "Too many concurrent sessions");
            return;
          }

          activeLiveSessionsByUid.set(authenticatedUid, activeCount + 1);
          sessionCounted = true;

          const ai = getGenAI();
          session = await ai.live.connect({
            model: "gemini-3.8-live",
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Kore" },
                },
              },
              systemInstruction:
                "Bạn là Sakura-sensei, một giáo viên người Nhật bản xứ dạy kaiwa (đàm thoại) JLPT N4. Bạn rất thân thiện, kiên nhẫn và luôn khuyến khích học viên nói. Nói tiếng Nhật tốc độ vừa phải, ngữ điệu tự nhiên, từ vựng và ngữ pháp trình độ N4. Nếu học viên nói sai hoặc lúng túng, hãy gợi ý hoặc chỉnh sửa nhẹ nhàng bằng tiếng Nhật hoặc tiếng Việt ngắn gọn. Mở đầu bằng một câu chào tiếng Nhật niềm nở.",
            },
            callbacks: {
              onmessage: (message: LiveServerMessage) => {
                if (isClosed || clientWs.readyState !== WebSocket.OPEN) return;
                const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                if (audio) {
                  clientWs.send(JSON.stringify({ audio }));
                }
                if (message.serverContent?.interrupted) {
                  clientWs.send(JSON.stringify({ interrupted: true }));
                }
              },
              onclose: () => {
                if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({ type: "session_closed" }));
                }
              },
              onerror: (err: unknown) => {
                console.error("Gemini Live session error:", err);
                if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(
                    JSON.stringify({
                      error: getErrorMessage(err, "Lỗi phiên đàm thoại Gemini Live"),
                    })
                  );
                }
              },
            },
          });

          if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: "ready" }));
          }
        } catch (err: unknown) {
          console.error("WebSocket Live Auth / Connect error:", err);
          if (clientWs.readyState === WebSocket.OPEN) {
            const errCode = getErrorCode(err);
            clientWs.send(
              JSON.stringify({
                error: errCode?.startsWith("auth/")
                  ? "Phiên đăng nhập không hợp lệ hoặc đã hết hạn."
                  : getErrorMessage(err, "Không thể khởi tạo phiên đàm thoại Gemini 3.8 Live."),
              })
            );
            clientWs.close(4001, "Authentication or connection failed");
          }
          cleanupSession();
        }
        return;
      }

      if (!session) return;

      if (typeof payload.audio === "string") {
        if (payload.audio.length === 0 || payload.audio.length > MAX_LIVE_AUDIO_BASE64_LEN) {
          return;
        }
        session.sendRealtimeInput({
          audio: {
            data: payload.audio,
            mimeType: "audio/pcm;rate=16000",
          },
        });
      } else if (typeof payload.text === "string") {
        const cleanText = payload.text.trim();
        if (!cleanText || cleanText.length > MAX_LIVE_TEXT_LEN) {
          clientWs.send(
            JSON.stringify({
              error: `Tin nhắn không được vượt quá ${MAX_LIVE_TEXT_LEN} ký tự.`,
            })
          );
          return;
        }
        const msgRate = textMsgLimiter(authenticatedUid);
        if (!msgRate.allowed) {
          clientWs.send(
            JSON.stringify({
              error: `Bạn đang gửi tin nhắn quá nhanh. Vui lòng đợi ${msgRate.retryAfterSec} giây.`,
            })
          );
          return;
        }
        session.sendRealtimeInput({
          text: cleanText,
        });
      }
    });

    clientWs.on("close", () => {
      clearTimeout(authTimeout);
      cleanupSession();
    });

    clientWs.on("error", () => {
      clearTimeout(authTimeout);
      cleanupSession();
    });
  });
}
