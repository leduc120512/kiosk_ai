import { MongoClient, type Db } from "mongodb";
import { env } from "../config/env.js";

/**
 * Một MongoClient dùng chung cả tiến trình (driver tự giữ pool kết nối). Tầng dữ liệu lấy bảng qua
 * getDb()/collections.ts, không phụ thuộc Fastify. Mở, đóng kết nối do db.plugin lo (như ERP Long Đỗ).
 */
export const mongoClient = new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });

export function getDb(): Db {
  return mongoClient.db(env.MONGODB_DB);
}
