import type { z } from "zod";

/** Câu báo theo từng ô: khoá là đường tới ô nối bằng dấu chấm ("menuChinh.2.duongDan"), mỗi ô chỉ giữ câu đầu tiên. */
export type LoiO = Record<string, string>;

/** Kết quả kiểm một form: câu báo của MỌI ô sai, và dữ liệu đã chuẩn hoá khi không ô nào sai. */
export interface KetQuaO<T> {
  loi: LoiO;
  duLieu: T | null;
}

/** Kiểm một giá trị theo schema, trả đủ lỗi từng ô kèm dữ liệu đã chuẩn hoá. */
export function kiemMoiO<T>(schema: z.ZodType<T>, giaTri: unknown): KetQuaO<T> {
  const kq = schema.safeParse(giaTri);
  if (kq.success) return { loi: {}, duLieu: kq.data };
  const loi: LoiO = {};
  for (const i of kq.error.issues) loi[i.path.join(".")] ??= i.message;
  return { loi, duLieu: null };
}

/** Kiểm một giá trị theo schema, trả câu báo từng ô (rỗng là đạt). Dùng ở form; backend dùng chính schema đó để chặn thật. */
export const loiTheoO = (schema: z.ZodType, giaTri: unknown): LoiO => kiemMoiO(schema, giaTri).loi;
