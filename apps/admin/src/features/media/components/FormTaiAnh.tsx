"use client";

import { useRef, useState } from "react";
import { taiAnh } from "@/features/media/actions";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { NHAN_O, NUT_CHINH, NUT_PHU, O_NHAP } from "@/components/common/ui";

/** Mũi tên tải lên (vẽ riêng: bộ biểu tượng chung chưa có). */
function BieuTuongTaiLen() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
    </svg>
  );
}

/** Nút "Tải ảnh lên" ở hàng công cụ; bấm thì mở khung tải ngay dưới nút. Chỉ .webp dưới 1 MB, bắt buộc mô tả ảnh. */
export function FormTaiAnh({ dsThuMuc }: { dsThuMuc: string[] }) {
  const [mo, datMo] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const { dang, tb, chay } = useHanhDong();
  return (
    <div className="relative">
      <button type="button" className={NUT_CHINH} aria-expanded={mo} aria-controls="khung-tai-anh" onClick={() => datMo(!mo)}>
        <BieuTuongTaiLen />
        Tải ảnh lên
      </button>
      {mo ? (
        <form
          id="khung-tai-anh"
          ref={form}
          aria-label="Tải ảnh lên"
          className="absolute top-full right-0 z-30 mt-2 w-[min(26rem,calc(100vw-2rem))] space-y-3 rounded-xl border border-line bg-the p-4 shadow-the-noi"
          onKeyDown={(e) => {
            if (e.key === "Escape") datMo(false);
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            chay(
              () => taiAnh(fd),
              () => form.current?.reset(),
            );
          }}
        >
          <p className="font-semibold text-ink">Tải ảnh lên thư viện</p>
          <div>
            <label htmlFor="tai-tep" className={NHAN_O}>
              Tệp ảnh (.webp, dưới 1 MB)
            </label>
            <input id="tai-tep" name="tep" type="file" accept="image/webp" required className="block w-full text-sm text-ink-2 file:mr-3 file:h-8 file:rounded-lg file:border file:border-line file:bg-soft file:px-3 file:text-xs file:font-medium file:text-ink" />
          </div>
          <div>
            <label htmlFor="tai-tm" className={NHAN_O}>
              Thư mục
            </label>
            <input id="tai-tm" name="thuMuc" list="ds-thu-muc" defaultValue="tai-len" className={O_NHAP} />
            <datalist id="ds-thu-muc">
              {dsThuMuc.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="tai-alt" className={NHAN_O}>
              Mô tả ảnh (alt) <span className="text-loi">*</span>
            </label>
            <input id="tai-alt" name="alt" required className={O_NHAP} placeholder="Ảnh chụp gì, cho người khiếm thị và Google" />
          </div>
          <DongThongBao tb={tb} />
          <div className="flex justify-end gap-2 border-t border-line-nhat pt-3">
            <button type="button" className={NUT_PHU} onClick={() => datMo(false)}>
              Đóng
            </button>
            <button className={NUT_CHINH} disabled={dang}>
              {dang ? "Đang tải..." : "Tải lên"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
