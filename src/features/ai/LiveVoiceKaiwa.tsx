import React, { useState } from "react";
import {
  AlertCircle,
  Headphones,
  LogIn,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Radio,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { KAIWA_TOPICS, KaiwaTopic } from "./kaiwaTopics";
import { KaiwaTopicsPanel } from "./KaiwaTopicsPanel";
import { useLiveVoiceAudio } from "./useLiveVoiceAudio";

export function LiveVoiceKaiwa() {
  const { user, getIdToken, signInWithGoogle } = useAuth();
  const [activeTopic, setActiveTopic] = useState<KaiwaTopic>(KAIWA_TOPICS[0]);
  const [textInput, setTextInput] = useState("");

  const {
    isConnected,
    isConnecting,
    isMuted,
    setIsMuted,
    statusText,
    error,
    isModelSpeaking,
    audioLevel,
    connectSession,
    disconnectSession,
    stopActiveAudioPlayback,
    sendText,
  } = useLiveVoiceAudio(getIdToken, activeTopic);

  const handleSendTextMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (sendText(textInput)) {
      setTextInput("");
    }
  };

  const handleSelectTopic = (topic: KaiwaTopic) => {
    setActiveTopic(topic);
    if (isConnected) {
      sendText(
        `Sensei ơi, em muốn đổi sang chủ đề: "${topic.title}". Bắt đầu với: "${topic.prompt}"`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-indigo-950 dark:bg-slate-900 rounded-2xl p-6 text-white border border-indigo-900 dark:border-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-indigo-200 text-xs font-medium mb-2">
              <Sparkles size={14} aria-hidden="true" />
              <span>Gemini Live API · Đàm thoại 2 chiều</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Luyện Kaiwa N4 cùng Sakura-sensei
            </h2>
            <p className="text-sm text-indigo-100/90 mt-1.5 max-w-2xl leading-relaxed">
              Trò chuyện trực tiếp bằng giọng nói theo thời gian thực để luyện phản xạ giao tiếp và phát âm JLPT N4.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!user ? (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="min-h-[44px] px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-colors flex items-center gap-2 cursor-pointer"
              >
                <LogIn size={17} aria-hidden="true" />
                <span>Đăng nhập Google</span>
              </button>
            ) : !isConnected ? (
              <button
                type="button"
                onClick={connectSession}
                disabled={isConnecting}
                className="min-h-[44px] px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-colors flex items-center gap-2 cursor-pointer"
              >
                <PhoneCall size={17} aria-hidden="true" />
                <span>{isConnecting ? "Đang kết nối..." : "Bắt đầu đàm thoại"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={disconnectSession}
                className="min-h-[44px] px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-sm transition-colors flex items-center gap-2 cursor-pointer"
              >
                <PhoneOff size={17} aria-hidden="true" />
                <span>Kết thúc cuộc gọi</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-800 dark:text-rose-200 text-sm flex items-start gap-3"
        >
          <AlertCircle size={19} aria-hidden="true" className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold">Thông báo lỗi:</strong>
            <span>{error}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-between min-h-[420px]">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 text-xs font-semibold">
            <Radio
              size={15}
              aria-hidden="true"
              className={isConnected ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400"}
            />
            <span>{statusText}</span>
          </div>

          <div className="relative my-8 flex flex-col items-center">
            {isConnected && (
              <div
                className={`absolute inset-0 rounded-full transition-transform duration-300 pointer-events-none -m-6 ${
                  isModelSpeaking || audioLevel > 15 ? "bg-indigo-500/15 scale-110" : "opacity-0"
                }`}
              />
            )}

            <div
              className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center p-2 text-white transition-all duration-300 relative z-10 ${
                !isConnected
                  ? "bg-slate-500 dark:bg-slate-700"
                  : isModelSpeaking
                  ? "bg-indigo-500 ring-8 ring-indigo-100 dark:ring-indigo-950"
                  : "bg-indigo-700 ring-8 ring-indigo-50 dark:ring-indigo-950/60"
              }`}
            >
              <div className="text-lg sm:text-xl font-bold tracking-tight">Sakura-sensei</div>
              <div className="text-xs text-indigo-100 font-medium mt-1">JLPT N4 Kaiwa</div>
            </div>

            <div className="mt-4 text-center" aria-live="polite">
              {isConnected ? (
                isModelSpeaking ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    <Volume2 size={15} aria-hidden="true" /> Sakura-sensei đang nói...
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <Mic size={15} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400" /> Đang lắng nghe bạn...
                  </span>
                )
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Nhấn &quot;Bắt đầu đàm thoại&quot; để trò chuyện với Sensei
                </span>
              )}
            </div>
          </div>

          {isConnected ? (
            <div className="w-full flex flex-col gap-3">
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  aria-pressed={isMuted}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border transition-colors flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer ${
                    isMuted
                      ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {isMuted ? <MicOff size={17} /> : <Mic size={17} />}
                  <span>{isMuted ? "Đã tắt Mic" : "Đang bật Mic"}</span>
                </button>

                <button
                  type="button"
                  onClick={stopActiveAudioPlayback}
                  disabled={!isModelSpeaking}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold disabled:opacity-40 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <VolumeX size={17} aria-hidden="true" />
                  <span>Ngắt lời</span>
                </button>
              </div>

              <form onSubmit={handleSendTextMessage} className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  aria-label="Nhập tin nhắn gửi cho Sensei"
                  placeholder="Hoặc gõ tin nhắn gửi cho Sensei..."
                  className="flex-1 min-h-[44px] px-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!textInput.trim()}
                  className="min-h-[44px] px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send size={14} aria-hidden="true" />
                  <span>Gửi</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <Headphones size={16} aria-hidden="true" className="text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Khuyến nghị đeo tai nghe để âm thanh rõ nét và hạn chế vọng mic.</span>
            </div>
          )}
        </div>

        <KaiwaTopicsPanel activeTopic={activeTopic} onSelectTopic={handleSelectTopic} />
      </div>
    </div>
  );
}
