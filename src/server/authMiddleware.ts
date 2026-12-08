import type { Request, Response, NextFunction } from "express";
import type { DecodedIdToken } from "firebase-admin/auth";
import { getAdminAuth } from "../services/firebaseAdmin";
import { getErrorMessage } from "../utils/errorMessage";
import { createRateLimiter } from "./rateLimiter";

export interface AuthenticatedRequest extends Request {
  user?: DecodedIdToken;
}

const aiSearchRateLimiter = createRateLimiter(20, 60_000);

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Vui lòng đăng nhập để sử dụng tính năng này." });
    return;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token || token.length > 8192) {
    res.status(401).json({ error: "Token xác thực không hợp lệ." });
    return;
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (err: unknown) {
    console.warn("[Auth] Invalid Firebase ID token:", getErrorMessage(err));
    res.status(401).json({ error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn." });
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: "Chưa xác thực người dùng." });
    return;
  }
  if (req.user.email_verified !== true || req.user.admin !== true) {
    res.status(403).json({ error: "Chỉ quản trị viên mới có quyền thực hiện thao tác này." });
    return;
  }
  next();
}

export function aiRateLimitMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const key = req.user?.uid || req.ip || "anonymous";
  const result = aiSearchRateLimiter(key);
  if (!result.allowed) {
    res.setHeader("Retry-After", String(result.retryAfterSec));
    res.status(429).json({
      error: `Bạn đang gửi yêu cầu quá nhanh. Vui lòng thử lại sau ${result.retryAfterSec} giây.`,
    });
    return;
  }
  next();
}
