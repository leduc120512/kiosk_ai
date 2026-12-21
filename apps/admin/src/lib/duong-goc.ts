/**
 * Trang quản trị nằm dưới đường này của chính web khách (như /wp-admin của WordPress): một host, một địa chỉ.
 * Next tự thêm vào Link, redirect, router; chỗ viết đường thô (<a>, <img>, <form action>) phải tự ghép qua `qt()`.
 */
export const DUONG_GOC = "/quan-tri";

/** Ghép đường thô trong trang quản trị: "/bai-viet" → "/quan-tri/bai-viet". */
export const qt = (duong: string) => `${DUONG_GOC}${duong}`;
