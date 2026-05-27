import { Hono } from "hono";
import { cors } from "hono/cors";
import { stream } from "hono/streaming";
import { spawn } from "child_process";
import path from "path";

const AGENTS_ROOT = path.resolve("/home/user/neuroscale-agents");

const app = new Hono()
  .basePath("api")
  .use(cors({ origin: "*" }))

  .get("/health", (c) => c.json({ status: "ok", ts: Date.now() }, 200))

  // SSE: run the full pipeline, stream every log line back in real time
  .get("/pipeline/run", async (c) => {
    c.header("Content-Type", "text/event-stream");
    c.header("Cache-Control", "no-cache");
    c.header("Connection", "keep-alive");
    c.header("X-Accel-Buffering", "no");

    return stream(c, async (s) => {
      const send = async (event: string, data: unknown) => {
        await s.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      await send("status", { phase: "start", message: "Pipeline initializing…" });

      const runner = spawn(
        "python3",
        ["-u", path.join(AGENTS_ROOT, "scripts", "stream_runner.py")],
        {
          cwd: AGENTS_ROOT,
          env: { ...process.env, DEMO_MODE: "true", PYTHONUNBUFFERED: "1" },
        }
      );

      let stdoutBuf = "";
      runner.stdout.on("data", async (chunk: Buffer) => {
        stdoutBuf += chunk.toString();
        const lines = stdoutBuf.split("\n");
        stdoutBuf = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const parsed = JSON.parse(trimmed);
            await send(parsed.event ?? "log", parsed);
          } catch {
            await send("log", { message: trimmed });
          }
        }
      });

      runner.stderr.on("data", async (chunk: Buffer) => {
        const msg = chunk.toString().trim();
        if (msg) await send("log", { agent: "SYSTEM", message: msg, level: "debug" });
      });

      await new Promise<void>((resolve) => {
        runner.on("close", async (code) => {
          await send("done", { code, message: code === 0 ? "Pipeline complete" : `Exited with code ${code}` });
          resolve();
        });
      });
    });
  })

  // Lightweight health check for agent status
  .get("/agents/status", (c) =>
    c.json({
      agents: [
        { name: "Watcher", status: "idle", model: "Gemini 1.5 Flash" },
        { name: "Diagnostician", status: "idle", model: "Gemini 1.5 Pro" },
        { name: "Operator", status: "idle", model: "Gemini 1.5 Pro" },
      ],
      mcp: [
        { name: "Arize Phoenix", connected: true },
        { name: "GitLab", connected: true },
      ],
    }, 200)
  );

export type AppType = typeof app;
export default app;
