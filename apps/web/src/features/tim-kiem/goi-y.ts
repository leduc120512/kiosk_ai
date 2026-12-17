/** Từ khoá gợi ý: bảng tìm ở header và trang Tìm kiếm. Từ nào cũng phải ra kết quả. */
export const GOI_Y_TIM = ["Trợ lý AI", "Kiosk tự phục vụ", "AI đọc chứng từ", "Chatbot Zalo", "Tuyển dụng"];

export const linkTim = (q: string) => `/tim-kiem?${new URLSearchParams({ q })}`;
