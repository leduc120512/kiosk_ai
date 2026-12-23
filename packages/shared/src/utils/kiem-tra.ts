const MAU_SDT = /^(\+?84|0)\d{8,10}$/;
const MAU_EMAIL = /^\S+@\S+\.\S+$/;

export const laSoDienThoai = (v: string): boolean => MAU_SDT.test(v.replace(/\s/g, ""));
/** Chữ tạm hay để ở ô chưa có số liệu, so sau khi bỏ khoảng trắng, ngoặc [[ ]] và viết thường. */
const CHU_TAM = new Set(["", "điền sau", "todo", "...", "…"]);
/** Ô đã có giá trị thật: không rỗng, không phải chữ tạm ("Điền sau", "TODO", "..."). */
export const coGiaTri = (v: unknown): v is string =>
  typeof v === "string" &&
  !CHU_TAM.has(
    v
      .normalize("NFC")
      .replace(/^\s*\[\[|\]\]\s*$/g, "")
      .trim()
      .toLowerCase(),
  );
export const laEmail = (v: string): boolean => MAU_EMAIL.test(v.trim());

/** Số điện thoại nằm lẫn trong câu chữ (vd khách gõ thẳng vào khung chat), cho phép cách bằng dấu cách, chấm, gạch. */
const MAU_SDT_TRONG_CHU = /(?<![\d+])(?:\+?84|0)(?:[\s.-]?\d){8,10}(?!\d)/g;

/** Tìm số điện thoại hợp lệ đầu tiên trong một đoạn chữ, trả về dạng chỉ có số (giữ dấu + đầu nếu có). Không có thì null. */
export function timSoDienThoai(chu: string): string | null {
  for (const m of chu.matchAll(MAU_SDT_TRONG_CHU)) {
    const so = m[0].replace(/[\s.-]/g, "");
    if (laSoDienThoai(so)) return so;
  }
  return null;
}

export type KetQuaKiemTra<T> =
  | { hopLe: true; duLieu: T }
  | { hopLe: false; loi: string; /** Tên ô sai, để đưa con trỏ về đó. */ truong?: string };

/** CV ứng tuyển: PDF hoặc Word, tối đa 5 MB. */
export const CV_TOI_DA_BYTE = 5 * 1024 * 1024;
export const CV_DUOI_NHAN = [".pdf", ".doc", ".docx"] as const;

/** Trả câu báo lỗi của tệp CV, hoặc null nếu dùng được. */
export function loiTepCv(tep: { name: string; size: number }): string | null {
  if (!CV_DUOI_NHAN.some((d) => tep.name.toLowerCase().endsWith(d))) return "CV nhận tệp PDF hoặc Word.";
  if (tep.size > CV_TOI_DA_BYTE) return "Tệp lớn hơn 5 MB, bạn chọn tệp nhỏ hơn giúp.";
  return null;
}

