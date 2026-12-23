import { existsSync } from "node:fs";
import { config as napFileEnv } from "dotenv";
import { z } from "zod";

/*
 * Đọc và kiểm MỌI biến môi trường một lần lúc khởi động (như backend ERP Long Đỗ). Thiếu hay sai thì dừng ngay,
 * không chạy nửa vời. Nơi khác dùng `env`, không đọc thẳng process.env.
 * .env.local (nếu có) ghi đè .env, dành cho cấu hình riêng từng máy dev.
 */
napFileEnv();
if (existsSync(".env.local")) napFileEnv({ path: ".env.local", override: true });

const LA_BAN_THAT = process.env.NODE_ENV === "production";

/** Khoá JWT mặc định, công khai trong mã: chỉ dùng được khi máy dev nghe ở chính máy (localhost). */
const KHOA_DEV = "khoa-dev-kiosk-web-chi-dung-tren-may-dev-0000";
/** Địa chỉ chỉ nghe trên chính máy, máy khác trong mạng không gọi tới được. */
export const laChiTrenMay = (host: string): boolean => ["localhost", "127.0.0.1", "::1"].includes(host);

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    SERVER_PORT: z.coerce.number().int().positive().default(3070),
    SERVER_HOST: z.string().min(1).default("localhost"),

    MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017"),
    MONGODB_DB: z.string().min(1).default("kiosk_web"),

    // Máy dev có khoá mặc định cho tiện; nghe ra ngoài hay bản chạy thật thì bắt buộc khai khoá riêng (kiểm ở superRefine).
    JWT_SECRET: z.string().min(32, "JWT_SECRET phải có ít nhất 32 ký tự").default(KHOA_DEV),
    // Thời hạn phiên đăng nhập quản trị: số kèm đơn vị s, m, h, d (vd 12h).
    ACCESS_TOKEN_TTL: z.string().regex(/^\d+[smhd]$/, "ACCESS_TOKEN_TTL dạng số kèm s, m, h, d (vd 12h)").default("12h"),

    CORS_ALLOWLIST: z.string().default(""),
    TRUST_PROXY_HOPS: z.coerce.number().int().nonnegative().default(0),

    WEB_URL: z.string().default(""),
    // Địa chỉ web dự phòng khi WEB_URL và ô "Địa chỉ web" ở quản trị chưa dùng được (cùng tên biến với web khách).
    NEXT_PUBLIC_SITE_URL: z.string().default(""),
    SMTP_KHOA: z.string().default(""),
    // Khoá gọi route làm mới trang của web (POST <WEB_URL>/api/lam-moi) sau mỗi lần sửa ở quản trị. Hai bên khai cùng giá trị.
    LAM_MOI_KHOA: z.string().default(""),
  })
  .superRefine((v, ctx) => {
    // Khoá JWT mặc định công khai trong mã: chỉ chấp nhận khi máy dev nghe ở chính máy, lộ ra mạng thì ai cũng tự ký được token.
    const moRaNgoai = v.NODE_ENV === "production" || !laChiTrenMay(v.SERVER_HOST);
    if (!moRaNgoai) return;
    if (v.JWT_SECRET === KHOA_DEV) ctx.addIssue({ code: "custom", path: ["JWT_SECRET"], message: "Bản chạy thật hoặc máy nghe ngoài localhost bắt buộc khai JWT_SECRET riêng" });
    if (v.NODE_ENV === "production" && !v.CORS_ALLOWLIST) ctx.addIssue({ code: "custom", path: ["CORS_ALLOWLIST"], message: "Bản chạy thật bắt buộc khai CORS_ALLOWLIST" });
  });

// Khoá để trống (chép nguyên .env.example) coi như không khai, để nhận giá trị mặc định.
const kq = envSchema.safeParse(Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== "")));
if (!kq.success) {
  // Chỉ in tên khoá và lý do, không in giá trị.
  console.error("[env] Cấu hình sai:", kq.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  process.exit(1);
}

export const env = kq.data;
export const laBanThat = LA_BAN_THAT;
