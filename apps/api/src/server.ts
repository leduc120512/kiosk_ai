import { env } from "./config/env.js";
import { buildApp } from "./app.js";

const app = await buildApp();

// Tắt êm: ngừng nhận yêu cầu mới, đóng kết nối MongoDB.
for (const tinHieu of ["SIGINT", "SIGTERM"] as const) {
  process.on(tinHieu, () => {
    void app.close().then(() => process.exit(0));
  });
}

try {
  await app.listen({ port: env.SERVER_PORT, host: env.SERVER_HOST });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
