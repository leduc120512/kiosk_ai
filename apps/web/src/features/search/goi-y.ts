import { chu } from "@/lib/chu";

/** Từ khoá gợi ý: bảng tìm ở header và trang Tìm kiếm. Từ nào cũng phải ra kết quả. Hàm, gọi lúc dựng (chữ sửa được ở quản trị). */
export const layGoiYTim = (): string[] => [chu("Trợ lý AI"), chu("Kiosk tự phục vụ"), chu("AI đọc chứng từ"), chu("Chatbot Zalo"), chu("Tuyển dụng")];

export const linkTim = (q: string) => `/tim-kiem?${new URLSearchParams({ q })}`;
