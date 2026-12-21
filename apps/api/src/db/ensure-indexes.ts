// Lệnh `pnpm db:indexes`: tạo chỉ mục rồi thoát.
import { mongoClient } from "./client.js";
import { ensureIndexes } from "./indexes.js";

await mongoClient.connect();
await ensureIndexes();
console.log("Đã tạo chỉ mục.");
await mongoClient.close();
