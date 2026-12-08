interface AudioContextCapableWindow {
  webkitAudioContext?: typeof AudioContext;
}

export interface WsIncomingMessage {
  type?: string;
  audio?: string;
  interrupted?: boolean;
  error?: string;
}

export function getAudioContextConstructor(): typeof AudioContext {
  const webkitCtor = (window as unknown as AudioContextCapableWindow).webkitAudioContext;
  return window.AudioContext || webkitCtor || AudioContext;
}

export function getErrorName(err: unknown): string | undefined {
  if (err instanceof Error) return err.name;
  if (typeof err === "object" && err !== null && "name" in err) {
    const n = (err as { name?: unknown }).name;
    return typeof n === "string" ? n : undefined;
  }
  return undefined;
}

export function pcmToBase64(float32Array: Float32Array): string {
  const int16Array = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16Array.buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodePcmBase64ToFloat32(base64Data: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / (int16[i] < 0 ? 0x8000 : 0x7fff);
  }
  return float32;
}
