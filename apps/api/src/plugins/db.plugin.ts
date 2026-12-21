import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import { getDb, mongoClient } from "../db/client.js";
import { ensureIndexes } from "../modules/website-chung/chi-muc.js";

/** Mở kết nối MongoDB lúc khởi động (không vào được thì dừng ngay), tạo chỉ mục, đóng khi tắt. */
export default fp(
  async function dbPlugin(app: FastifyInstance) {
    await mongoClient.connect();
    await getDb().command({ ping: 1 });
    await ensureIndexes();
    app.log.info("[mongo] đã kết nối");
    app.addHook("onClose", async () => {
      await mongoClient.close();
    });
  },
  { name: "db" },
);
