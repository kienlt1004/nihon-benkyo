import { useCallback, useEffect, useState } from "react";

interface SpeakOptions {
  rate?: number;
  sanitize?: boolean;
}

export function useJapaneseSpeech(defaultRate = 0.9) {
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = useCallback(
    (text: string, options?: SpeakOptions) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();

      const shouldSanitize = options?.sanitize ?? false;
      const cleanText = shouldSanitize
        ? text.replace(/〜|～|（.*?）|\(.*?\)/g, "").trim() || text
        : text;

      setSpeakingText(text);
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "ja-JP";
      utterance.rate = options?.rate ?? defaultRate;
      utterance.onend = () => setSpeakingText(null);
      utterance.onerror = () => setSpeakingText(null);
      window.speechSynthesis.speak(utterance);
    },
    [defaultRate]
  );

  return { speak, speakingText };
}
