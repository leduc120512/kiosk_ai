import { twMerge } from "tailwind-merge";

/**
 * Ghép class, bỏ giá trị rỗng, và GỘP class Tailwind trùng tác dụng: class đứng sau thắng.
 * Vd cn("p-6 bg-soft", "p-0 bg-nen-demo") ra "p-0 bg-nen-demo", cn("inline-flex", "hidden md:inline-flex") ẩn được nút.
 */
export const cn = (...ds: Array<string | false | null | undefined>): string => twMerge(ds.filter(Boolean).join(" "));
