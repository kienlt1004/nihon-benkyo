import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../../utils/errorMessage";
import type { KaiwaTopic } from "./kaiwaTopics";
import {
  decodePcmBase64ToFloat32,
  getAudioContextConstructor,
  getErrorName,
  pcmToBase64,
  WsIncomingMessage,
} from "./liveVoiceAudioUtils";

export function useLiveVoiceAudio(
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>,
  activeTopic: KaiwaTopic
) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [statusText, setStatusText] = useState("Sẵn sàng bắt đầu");
  const [error, setError] = useState<string | null>(null);
  const [isModelSpeaking, setIsModelSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const isServerReadyRef = useRef(false);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const isMutedRef = useRef(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const stopActiveAudioPlayback = useCallback(() => {
    activeSourcesRef.current.forEach((source) => {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // ignore
      }
    });
    activeSourcesRef.current = [];
    if (outputAudioCtxRef.current) {
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
    }
    setIsModelSpeaking(false);
  }, []);

  const disconnectSession = useCallback(() => {
    isServerReadyRef.current = false;
    stopActiveAudioPlayback();

    if (scriptProcessorRef.current) {
      try {
        scriptProcessorRef.current.disconnect();
      } catch {
        // ignore
      }
      scriptProcessorRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      try {
        inputAudioCtxRef.current.close();
      } catch {
        // ignore
      }
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      try {
        outputAudioCtxRef.current.close();
      } catch {
        // ignore
      }
      outputAudioCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }

    setIsConnected(false);
    setIsConnecting(false);
    setIsModelSpeaking(false);
    setAudioLevel(0);
    setStatusText("Đã ngắt kết nối");
  }, [stopActiveAudioPlayback]);

  useEffect(() => {
    return () => {
      disconnectSession();
    };
  }, [disconnectSession]);

  const playPcmChunk = useCallback((base64Data: string) => {
    try {
      const AudioCtx = getAudioContextConstructor();
      if (!outputAudioCtxRef.current) {
        outputAudioCtxRef.current = new AudioCtx({ sampleRate: 24000 });
      }
      const ctx = outputAudioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const float32 = decodePcmBase64ToFloat32(base64Data);
      const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
      audioBuffer.copyToChannel(float32, 0);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);

      const now = ctx.currentTime;
      if (nextStartTimeRef.current < now) {
        nextStartTimeRef.current = now;
      }

      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioBuffer.duration;

      activeSourcesRef.current.push(source);
      setIsModelSpeaking(true);

      source.onended = () => {
        activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
        if (activeSourcesRef.current.length === 0) {
          setIsModelSpeaking(false);
        }
      };
    } catch (e) {
      console.error("Lỗi phát âm thanh Live:", e);
    }
  }, []);

  const connectSession = async () => {
    try {
      setError(null);
      setIsConnecting(true);
      setStatusText("Đang kiểm tra đăng nhập...");

      const token = await getIdToken();
      if (!token) {
        setError("Vui lòng đăng nhập Google trước khi bắt đầu đàm thoại AI.");
        setIsConnecting(false);
        setStatusText("Yêu cầu đăng nhập");
        return;
      }

      setStatusText("Đang xin quyền Microphone...");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      mediaStreamRef.current = stream;

      const AudioCtx = getAudioContextConstructor();
      inputAudioCtxRef.current = new AudioCtx({ sampleRate: 16000 });
      outputAudioCtxRef.current = new AudioCtx({ sampleRate: 24000 });

      if (inputAudioCtxRef.current.state === "suspended") {
        await inputAudioCtxRef.current.resume();
      }
      if (outputAudioCtxRef.current.state === "suspended") {
        await outputAudioCtxRef.current.resume();
      }

      setStatusText("Đang kết nối Gemini 3.8 Live API...");
      isServerReadyRef.current = false;
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/api/live-voice`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatusText("Đang xác thực & khởi tạo Sakura-sensei...");
        ws.send(JSON.stringify({ type: "auth", token }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(String(event.data)) as WsIncomingMessage;
          if (data.type === "ready") {
            isServerReadyRef.current = true;
            setStatusText("Đã kết nối! Đang trò chuyện với Sakura-sensei...");
            setIsConnected(true);
            setIsConnecting(false);

            if (activeTopic.prompt) {
              ws.send(
                JSON.stringify({
                  text: `Chào Sakura-sensei, hôm nay em muốn luyện tập chủ đề: "${activeTopic.title}". Bắt đầu với gợi ý: "${activeTopic.prompt}". Sensei hãy mở lời chào và đặt câu hỏi mở đầu cho em nhé.`,
                })
              );
            }
            return;
          }
          if (data.audio) playPcmChunk(data.audio);
          if (data.interrupted) stopActiveAudioPlayback();
          if (data.error) setError(data.error);
        } catch (e) {
          console.error("Lỗi giải mã tin nhắn WebSocket:", e);
        }
      };

      ws.onerror = (err) => {
        console.error("Lỗi WebSocket Live:", err);
        setError("Không thể kết nối đến máy chủ đàm thoại.");
        disconnectSession();
      };

      ws.onclose = () => {
        isServerReadyRef.current = false;
        setIsConnected(false);
        setIsConnecting(false);
        setStatusText("Phiên đàm thoại đã kết thúc");
      };

      const source = inputAudioCtxRef.current.createMediaStreamSource(stream);
      const processor = inputAudioCtxRef.current.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;

      source.connect(processor);
      processor.connect(inputAudioCtxRef.current.destination);

      processor.onaudioprocess = (e) => {
        if (isMutedRef.current || !isServerReadyRef.current || ws.readyState !== WebSocket.OPEN) {
          return;
        }
        const channelData = e.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < channelData.length; i++) {
          sum += Math.abs(channelData[i]);
        }
        const avg = sum / channelData.length;
        setAudioLevel(Math.min(100, Math.round(avg * 400)));
        ws.send(JSON.stringify({ audio: pcmToBase64(channelData) }));
      };
    } catch (err: unknown) {
      console.error("Lỗi khởi tạo Microphone / Live API:", err);
      setError(
        getErrorName(err) === "NotAllowedError"
          ? "Trình duyệt chưa được cấp quyền Microphone. Vui lòng cho phép quyền Mic để trò chuyện."
          : getErrorMessage(err, "Không thể khởi động kết nối đàm thoại thoại.")
      );
      disconnectSession();
    }
  };

  const sendText = (text: string) => {
    const clean = text.trim();
    if (!clean || !isServerReadyRef.current || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return false;
    }
    wsRef.current.send(JSON.stringify({ text: clean }));
    return true;
  };

  return {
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
  };
}
