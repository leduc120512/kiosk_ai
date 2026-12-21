// Đóng gói backend thành dist/server.js (ESM). Gói thư viện ở node_modules để ngoài, riêng @kiosk-ai/shared (mã TS) gói vào.
import { readFileSync } from "node:fs";
import { build } from "esbuild";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const ngoai = Object.keys(pkg.dependencies ?? {}).filter((t) => !t.startsWith("@kiosk-ai/"));

await build({
  entryPoints: ["src/server.ts"],
  outfile: "dist/server.js",
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  sourcemap: true,
  external: [...ngoai, "zustand"],
  logLevel: "warning",
  // Bản đóng gói luôn là bản chạy thật (kiểm tài khoản, khoá JWT, CORS ở config/env.ts), kể cả khi quên khai NODE_ENV.
  banner: { js: 'process.env.NODE_ENV ||= "production";' },
});
console.log("Đã đóng gói dist/server.js");
