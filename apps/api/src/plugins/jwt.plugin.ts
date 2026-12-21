import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import jwt from "@fastify/jwt";
import { env } from "../config/env.js";

/** Nội dung token. `sub` là mã người dùng; `ten` để ghi nhật ký; `sid` là mã phiên (cùng tên claim với ERP). Gộp vào ERP thì dùng JwtUser của ERP. */
export interface JwtUser {
  sub: string;
  role?: string;
  ten?: string;
  sid?: string;
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: JwtUser;
    user: JwtUser;
  }
}

export default fp(
  async function jwtPlugin(app: FastifyInstance) {
    // Chốt thuật toán, token ký kiểu khác (kể cả "none") không bao giờ hợp lệ.
    await app.register(jwt, { secret: env.JWT_SECRET, sign: { expiresIn: env.ACCESS_TOKEN_TTL }, verify: { algorithms: ["HS256"] } });
  },
  { name: "jwt" },
);
