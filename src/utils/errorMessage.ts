/**
 * Safely extract a human-readable error message from an unknown thrown value.
 */
export function getErrorMessage(err: unknown, fallback = "Đã xảy ra lỗi không xác định."): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (typeof err === "object" && err !== null && "message" in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) {
      return msg;
    }
  }
  if (typeof err === "string" && err.trim()) {
    return err;
  }
  return fallback;
}

/**
 * Extract Firebase Auth error code if present.
 */
export function getErrorCode(err: unknown): string | undefined {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}
