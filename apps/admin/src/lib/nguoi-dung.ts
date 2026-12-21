import { api } from "./api";

/** Người đang đăng nhập (tên hiện ở nhật ký, tác giả bài). Backend đọc từ token. */
export async function nguoiDung(): Promise<string> {
  return (await api<{ ten: string }>("/website/auth/toi")).ten;
}
