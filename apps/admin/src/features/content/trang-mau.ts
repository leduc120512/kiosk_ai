import { dsBaiViet } from "@/features/posts/queries";
import { dsViTri } from "@/features/recruitment/queries";

/** Đường dẫn của một bài đang hiện trên web, để mở thử "Trang bài viết". */
export const motBaiDangHien = async (): Promise<string | undefined> => (await dsBaiViet("da-dang", "", "", 1)).ds[0]?.slug;

/** Mã của một vị trí đang tuyển, để mở thử "Trang chi tiết vị trí". */
export const motViTriDangTuyen = async (): Promise<string | undefined> => (await dsViTri()).find((v) => v.trangThai === "dang-tuyen")?._id;
