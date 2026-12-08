import "dotenv/config";
import express from "express";
import http from "http";
import path from "path";
import { createServer as createViteServer } from "vite";
import { executeServerSync, getCronSyncStatus } from "./src/services/serverSync";
import { requireAdmin, requireAuth } from "./src/server/authMiddleware";
import { registerAiSearchRoute } from "./src/server/aiSearchRoute";
import { attachLiveVoiceWebSocket } from "./src/server/liveVoiceWs";
import { getErrorMessage } from "./src/utils/errorMessage";

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/sync/cron-status", requireAuth, requireAdmin, (_req, res) => {
    res.json(getCronSyncStatus());
  });

  app.post("/api/sync/cron-schedule", requireAuth, requireAdmin, (_req, res) => {
    res.status(400).json({
      error: "Chế độ đồng bộ tự động định kỳ đã tắt. Vui lòng dùng đồng bộ thủ công.",
    });
  });

  app.post("/api/sync/cron-toggle", requireAuth, requireAdmin, (_req, res) => {
    res.status(400).json({
      error: "Chế độ đồng bộ tự động định kỳ đã tắt. Vui lòng dùng đồng bộ thủ công.",
    });
  });

  app.post("/api/sync/trigger", requireAuth, requireAdmin, async (_req, res) => {
    try {
      const result = await executeServerSync("manual");
      res.json(result);
    } catch (err: unknown) {
      res.status(500).json({ error: getErrorMessage(err, "Sync failed") });
    }
  });

  app.post("/api/sync/kanji", requireAuth, requireAdmin, async (_req, res) => {
    try {
      const result = await executeServerSync("kanji_manual");
      res.json(result);
    } catch (err: unknown) {
      res.status(500).json({ error: getErrorMessage(err, "Kanji Sync failed") });
    }
  });

  registerAiSearchRoute(app);

  const server = http.createServer(app);
  attachLiveVoiceWebSocket(server);

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err: unknown) => {
  console.error("Critical server startup error:", getErrorMessage(err));
  process.exit(1);
});
