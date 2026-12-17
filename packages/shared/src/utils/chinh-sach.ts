import type { ChinhSach } from "../types";

/** Trang còn thông tin tạm `[[...]]` chờ chốt: vẫn xem được nhưng chưa cho Google lập chỉ mục, không vào sitemap. */
export const conChoChot = (t: ChinhSach): boolean => JSON.stringify(t).includes("[[");
