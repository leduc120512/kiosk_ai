/** id của mục thứ i (tính từ 0) trên trang chính sách, cũng là phần sau dấu # của link. Dùng ở cả server và client. */
export const idMuc = (i: number): string => `muc-${i + 1}`;
