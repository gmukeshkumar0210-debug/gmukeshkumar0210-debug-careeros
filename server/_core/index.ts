import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createRoadmapReport, parseReportInput, reportFilename } from "../report";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  // PDF export of the student's roadmap (see server/report.ts)
  app.post("/api/reports/roadmap.pdf", (req, res) => {
    let input;
    try {
      input = parseReportInput(req.body);
    } catch {
      res.status(400).json({ error: "That report request was missing some details." });
      return;
    }

    try {
      const doc = createRoadmapReport(input);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${reportFilename(input)}"`
      );
      res.setHeader("Cache-Control", "no-store");
      doc.on("error", error => {
        console.error("[report] PDF failed:", error);
        if (!res.headersSent) res.status(500).end();
        else res.end();
      });
      doc.pipe(res);
      doc.end();
    } catch (error) {
      console.error("[report] PDF failed:", error);
      if (!res.headersSent) res.status(500).json({ error: "The PDF could not be created." });
    }
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
