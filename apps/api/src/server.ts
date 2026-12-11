import { pool } from "@taskflow/database";

import { app } from "./app.ts";

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "127.0.0.1";

const server = app.listen(port, host, () => {
  console.log(`TaskFlow API running at http://${host}:${port}`);
});

let isShuttingDown = false;

const shutdown = async (signal: NodeJS.Signals) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`[Shutdown] Received ${signal}`);

  const timeout = setTimeout(() => {
    console.error("[Shutdown] Timed out. Forcing exit.");
    process.exit(1);
  }, 10_000);

  timeout.unref();

  try {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });

    console.log("[Shutdown] HTTP server closed");

    await pool.end();

    console.log("[Shutdown] Database pool closed");
    console.log("[Shutdown] Completed successfully");

    process.exitCode = 0;
  } catch (error) {
    console.error("[Shutdown] Failed:", error);

    process.exit(1);
  } finally {
    clearTimeout(timeout);
  }
};

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
