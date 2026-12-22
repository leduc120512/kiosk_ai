"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong, layVe, type Loi } from "@/lib/api";
import { dsBaiViet } from "@/features/posts/queries";
import { dsChinhSach, dsGiaiPhap } from "@/features/records/queries";
import { dsAnh } from "./queries";
import type { KetQua } from "@/lib/kieu";

/*
 * Thao tác thư viện ảnh: gọi backend (apps/api, /website/anh). Backend kiểm ảnh (chỉ .webp thật, dưới 1 MB),
 * ghi tệp vào kho ảnh của backend (không ghi đè), ghi MongoDB và nhật ký. Xoá là xoá mềm, tệp vẫn giữ.
 */

export async function suaAlt(duong: string, alt: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api("/website/anh/alt", { method: "PATCH", body: { duong, alt } });
    revalidatePath("/thu-vien");
    return "Đã lưu mô tả. Chỗ nào chọn ảnh này về sau sẽ gợi ý mô tả này.";
  });
}

/** Tải MỘT ảnh lên kho ảnh của backend (tải nhiều ảnh thì gọi lần lượt, xong hết trình duyệt mới làm mới trang). Trùng tên thì thêm số, không ghi đè. */
export async function taiAnh(fd: FormData): Promise<KetQua> {
  const tep = fd.get("tep");
  if (!(tep instanceof File) || !tep.size) return { ok: false, loi: "Chọn một tệp ảnh." };
  return hanhDong(async () => {
    // Gửi lại đúng ba phần backend cần (phần chữ trước, tệp sau).
    const gui = new FormData();
    gui.set("thuMuc", String(fd.get("thuMuc") ?? ""));
    gui.set("alt", String(fd.get("alt") ?? ""));
    gui.set("tep", tep, tep.name);
    const { duong } = await api<{ duong: string }>("/website/anh", { form: gui });
    return `Đã tải lên ${duong}.`;
  });
}

/** Xoá mềm ảnh khỏi thư viện (tệp giữ nguyên). Ảnh đang dùng thì backend không cho xoá. */
export async function xoaAnh(duong: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api("/website/anh", { method: "DELETE", query: { duong } });
    revalidatePath("/", "layout");
    return "Đã xoá khỏi thư viện.";
  });
}

/** Danh sách ảnh để chọn trong form (lấy khi mở hộp chọn, không tải sẵn theo trang). */
export async function layAnhChon(): Promise<{ ok: true; ds: { duong: string; ten: string; thuMuc: string; alt: string }[] } | Loi> {
  return layVe(async () => ({ ds: (await dsAnh()).map((a) => ({ duong: a.duong, ten: a.ten, thuMuc: a.thuMuc, alt: a.alt })) }));
}

export interface NoiThemAnh {
  ten: string;
  /** Màn sửa trong quản trị (chưa gồm "/quan-tri"). */
  href: string;
}

/** Bài viết để đưa ảnh vào, tìm theo tiêu đề (mới nhất trước, một trang đầu). */
export async function layBaiThemAnh(q: string): Promise<{ ok: true; ds: NoiThemAnh[]; tong: number } | Loi> {
  return layVe(async () => {
    const kq = await dsBaiViet("", "", q.slice(0, 80), 1);
    return { ds: kq.ds.filter((b) => b.trangThai !== "da-xoa").map((b) => ({ ten: b.tieuDe, href: `/bai-viet/${b._id}` })), tong: kq.tong };
  });
}

/** Giải pháp, chính sách để đưa ảnh vào banner. */
export async function layTrangThemAnh(): Promise<{ ok: true; giaiPhap: NoiThemAnh[]; chinhSach: NoiThemAnh[] } | Loi> {
  return layVe(async () => {
    const [gp, cs] = await Promise.all([dsGiaiPhap(), dsChinhSach()]);
    return {
      giaiPhap: gp.map((g) => ({ ten: g.giaTri.ten, href: `/giai-phap/${g._id}` })),
      chinhSach: cs.map((c) => ({ ten: c.giaTri.ten, href: `/chinh-sach/${c._id}` })),
    };
  });
}
