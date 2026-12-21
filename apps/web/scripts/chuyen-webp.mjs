// Chuyển ảnh gốc (png, jpg, jpeg) trong assets-src/ sang .webp vào public/images/, giữ nguyên cây thư mục.
// Chạy: pnpm webp   (tuỳ chọn: --chat-luong=80 --rong-toi-da=1920)
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const goc = path.dirname(fileURLToPath(import.meta.url));
const THU_MUC_VAO = path.resolve(goc, "../assets-src");
const THU_MUC_RA = path.resolve(goc, "../public/images");
const DUOI_NHAN = new Set([".png", ".jpg", ".jpeg"]);

const thamSo = Object.fromEntries(
  process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")),
);
const chatLuong = Number(thamSo["chat-luong"] ?? 80);
const rongToiDa = Number(thamSo["rong-toi-da"] ?? 1920);
const GIOI_HAN = 1024 * 1024;
const quaCo = [];

async function duyet(thuMuc) {
  const ketQua = [];
  for (const ten of await readdir(thuMuc)) {
    const day = path.join(thuMuc, ten);
    if ((await stat(day)).isDirectory()) ketQua.push(...(await duyet(day)));
    else if (DUOI_NHAN.has(path.extname(ten).toLowerCase())) ketQua.push(day);
  }
  return ketQua;
}

const dsAnh = await duyet(THU_MUC_VAO);
if (dsAnh.length === 0) {
  console.log("Không có ảnh png/jpg nào trong assets-src/.");
  process.exit(0);
}
for (const vao of dsAnh) {
  const tuongDoi = path.relative(THU_MUC_VAO, vao).replace(/\.(png|jpe?g)$/i, ".webp");
  const ra = path.join(THU_MUC_RA, tuongDoi);
  await mkdir(path.dirname(ra), { recursive: true });
  const info = await sharp(vao)
    .resize({ width: rongToiDa, withoutEnlargement: true })
    .webp({ quality: chatLuong })
    .toFile(ra);
  console.log(`${path.relative(THU_MUC_VAO, vao)} -> images/${tuongDoi.replaceAll("\\", "/")} (${Math.round(info.size / 1024)} KB)`);
  // Quy định ảnh web: mỗi file dưới 1 MB (CLAUDE.md luật 5).
  if (info.size >= GIOI_HAN) quaCo.push(tuongDoi);
}
if (quaCo.length) {
  console.warn(`\nVượt 1 MB (quy định ảnh web): ${quaCo.join(", ")}. Chạy lại với --chat-luong=70 hoặc thu nhỏ ảnh gốc.`);
  process.exitCode = 1;
}
