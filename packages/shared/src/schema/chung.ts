import type { z } from "zod";

/** Câu báo theo từng ô: khoá là đường tới ô nối bằng dấu chấm ("menuChinh.2.duongDan"), mỗi ô chỉ giữ câu đầu tiên. */
export type LoiO = Record<string, string>;

/** Kiểm một giá trị theo schema, trả câu báo từng ô (rỗng là đạt). Dùng ở form; backend dùng chính schema đó để chặn thật. */
export function loiTheoO(schema: z.ZodType, giaTri: unknown): LoiO {
  const kq = schema.safeParse(giaTri);
  if (kq.success) return {};
  const ra: LoiO = {};
  for (const i of kq.error.issues) ra[i.path.join(".")] ??= i.message;
  return ra;
}
