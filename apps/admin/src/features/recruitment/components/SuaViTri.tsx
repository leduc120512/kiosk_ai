"use client";

import { useRouter } from "next/navigation";
import { homNayVn } from "@kiosk-ai/shared/utils";
import { useState, useTransition } from "react";
import type { ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { luuViTri } from "@/features/recruitment/actions";
import { KHOA_BIEU_TUONG, TEN_BIEU_TUONG, TT_VI_TRI } from "@/lib/trang-thai";
import { baoNoi } from "@/components/common/BaoNoi";
import { CanhBaoRoi } from "@/components/common/CanhBaoRoi";
import { HopXacNhan } from "@/components/common/HopThoai";
import { ThanhLuu } from "@/components/common/ThanhLuu";
import { ONgay } from "@/components/common/ONgay";
import { NHAN_O, O_NHAP } from "@/components/common/ui";
import { DsThongTin, HINH_THUC, TheMuc } from "./ChiTiet";
import { useTranhDe } from "@/components/common/tranh-de";
import type { KetQua } from "@/lib/kieu";

/**
 * Sửa một vị trí: đúng các trường trang Tuyển dụng trên web đang dùng, cộng trạng thái, số người cần.
 * Trái là tin tuyển dụng rồi tới `children` (bảng hồ sơ); phải là thẻ "Thiết lập" (trạng thái, số người, cờ)
 * kèm `thongTin` (dòng tóm tắt do trang máy chủ đưa vào). Mobile: tin tuyển dụng trước, thiết lập, rồi bảng hồ sơ.
 */
export function SuaViTri({
  idCu,
  dau,
  trangThai,
  dangHien,
  soLuong,
  lyDo,
  nen,
  chuaXong = 0,
  thongTin,
  children,
}: {
  idCu: string | null;
  dau: ViTriTuyenDung;
  trangThai: string;
  /** Đang hiện trên web: đang tuyển và chưa hết hạn nộp. */
  dangHien: boolean;
  soLuong: number;
  lyDo: string;
  /** Mốc lần sửa cuối (mocSua). */
  nen: string;
  /** Số hồ sơ chưa có kết quả của vị trí. */
  chuaXong?: number;
  thongTin?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const r = useRouter();
  const [v, datV] = useState(dau);
  const [tt, datTt] = useState({ trangThai, soLuong, lyDo });
  const [dang, batDau] = useTransition();
  const dat = <K extends keyof ViTriTuyenDung>(k: K, x: ViTriTuyenDung[K]) => datV((c) => ({ ...c, [k]: x }));
  const doi = JSON.stringify(v) !== JSON.stringify(dau) || tt.trangThai !== trangThai || tt.soLuong !== soLuong || tt.lyDo !== lyDo;
  const [hoi, datHoi] = useState(false);
  const quaHan = tt.trangThai === "dang-tuyen" && !!v.hanNop && v.hanNop.slice(0, 10) < homNayVn();
  const dongLai = tt.trangThai === "da-dong" && trangThai !== "da-dong" && chuaXong > 0;
  const { tranh, hop } = useTranhDe();
  const goi = () => tranh(luuLen);
  const luuLen = async (luuDe: boolean): Promise<KetQua> => {
    const kq = await luuViTri(idCu, { giaTri: v, ...tt, nen: luuDe ? undefined : nen });
    if (!kq.ok) return kq;
    if (kq.id !== idCu) r.replace(`/tuyen-dung/${kq.id}`);
    else r.refresh();
    return { ok: true, thongBao: kq.thongBao };
  };
  const luu = () => {
    if (quaHan || dongLai) return datHoi(true);
    batDau(async () => {
      const kq = await goi();
      if (!kq.ok) baoNoi(kq.loi, true);
      else if (kq.thongBao) baoNoi(kq.thongBao);
    });
  };
  const dong = (k: "viecLam" | "yeuCau" | "diemCong", ten: string) => (
    <div>
      <label htmlFor={`vt-${k}`} className={NHAN_O}>
        {ten} <span className="font-normal text-ink-3">(mỗi dòng một ý)</span>
      </label>
      <textarea id={`vt-${k}`} rows={5} className={O_NHAP} value={v[k].join("\n")} onChange={(e) => dat(k, e.target.value.split("\n"))} />
    </div>
  );
  return (
    <>
      <CanhBaoRoi khi={doi && !dang} />
      {hop}
      {hoi ? (
        <HopXacNhan tieuDe={dongLai ? "Đóng vị trí này?" : "Hạn nộp đã qua"} nut={dongLai ? "Đóng vị trí" : "Vẫn lưu"} lam={goi} dong={() => datHoi(false)}>
          {dongLai ? (
            <p>
              Còn {chuaXong} hồ sơ chưa có kết quả (Đạt hoặc Không đạt). Đóng vị trí thì web ẩn tin ngay, các hồ sơ đó vẫn giữ nguyên để xử lý tiếp.
            </p>
          ) : (
            <p>Vị trí đang để “Đang tuyển” nhưng hạn nộp đã qua, nên web sẽ không hiện tin này và không nhận hồ sơ. Muốn tuyển tiếp thì đổi hạn nộp.</p>
          )}
        </HopXacNhan>
      ) : null}
      <ThanhLuu webNgay={dangHien || tt.trangThai === "dang-tuyen"} tt={doi ? "chua-luu" : dangHien ? "da-xuat-ban" : null} dang={dang} luu={{ lam: luu, tat: !doi }} />
      {/* Khoá trong lúc lưu: lưu xong form dựng lại theo bản mới, chữ gõ xen vào sẽ mất. */}
      <fieldset disabled={dang} className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <TheMuc icon="tin" ten="Tin tuyển dụng trên web" than="space-y-4 p-5">
            <div>
              <label htmlFor="vt-ten" className={NHAN_O}>
                Tên vị trí <span className="text-loi">*</span>
              </label>
              <input id="vt-ten" className={O_NHAP} value={v.ten} onChange={(e) => dat("ten", e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="vt-pb" className={NHAN_O}>
                  Ngành nghề
                </label>
                <input id="vt-pb" className={O_NHAP} value={v.phongBan} onChange={(e) => dat("phongBan", e.target.value)} />
              </div>
              <div>
                <label htmlFor="vt-dd" className={NHAN_O}>
                  Nơi làm việc
                </label>
                <input id="vt-dd" className={O_NHAP} value={v.diaDiem} onChange={(e) => dat("diaDiem", e.target.value)} />
              </div>
              <div>
                <label htmlFor="vt-ht" className={NHAN_O}>
                  Hình thức
                </label>
                <select id="vt-ht" className={O_NHAP} value={v.hinhThuc} onChange={(e) => dat("hinhThuc", e.target.value as ViTriTuyenDung["hinhThuc"])}>
                  {Object.entries(HINH_THUC).map(([k, t]) => (
                    <option key={k} value={k}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="vt-kn" className={NHAN_O}>
                  Kinh nghiệm
                </label>
                <input id="vt-kn" className={O_NHAP} value={v.kinhNghiem} onChange={(e) => dat("kinhNghiem", e.target.value)} />
              </div>
              <div>
                <span className={NHAN_O}>Lương (triệu/tháng)</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    aria-label="Lương từ"
                    placeholder="Từ"
                    className={O_NHAP}
                    value={v.luong?.tu ?? ""}
                    onChange={(e) => dat("luong", e.target.value ? { tu: Number(e.target.value), ...(v.luong?.den !== undefined ? { den: v.luong.den } : {}) } : undefined)}
                  />
                  <input
                    type="number"
                    min={0}
                    aria-label="Lương đến"
                    placeholder="Đến"
                    className={O_NHAP}
                    value={v.luong?.den ?? ""}
                    disabled={!v.luong}
                    onChange={(e) => v.luong && dat("luong", e.target.value ? { tu: v.luong.tu, den: Number(e.target.value) } : { tu: v.luong.tu })}
                  />
                </div>
                <p className="mt-1 text-xs text-ink-3">Để trống là thoả thuận.</p>
              </div>
              <div>
                <label htmlFor="vt-han" className={NHAN_O}>
                  Hạn nộp
                </label>
                <ONgay id="vt-han" className={O_NHAP} value={v.hanNop.slice(0, 10)} onChange={(e) => dat("hanNop", e.target.value)} />
                {quaHan ? <p className="mt-1 text-xs text-loi">Đã qua hạn, web không hiện tin này.</p> : null}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {dong("viecLam", "Việc sẽ làm")}
              {dong("yeuCau", "Yêu cầu")}
            </div>
            {dong("diemCong", "Điểm cộng")}
          </TheMuc>
        </div>
        <div className="lg:row-span-2">
        <TheMuc icon="xu-ly" ten="Thiết lập" than="space-y-4 p-5">
          <div>
            <label htmlFor="vt-tt" className={NHAN_O}>
              Trạng thái
            </label>
            <select id="vt-tt" className={O_NHAP} value={tt.trangThai} onChange={(e) => datTt({ ...tt, trangThai: e.target.value })}>
              {Object.entries(TT_VI_TRI).map(([k, x]) => (
                <option key={k} value={k}>
                  {x.ten}
                </option>
              ))}
            </select>
          </div>
          {tt.trangThai !== "dang-tuyen" ? (
            <div>
              <label htmlFor="vt-ld" className={NHAN_O}>
                Lý do <span className="text-loi">*</span>
              </label>
              <input id="vt-ld" className={O_NHAP} value={tt.lyDo} onChange={(e) => datTt({ ...tt, lyDo: e.target.value })} placeholder="Đủ người, dừng ngân sách..." />
              <p className="mt-1 text-xs text-ink-3">Vị trí không “Đang tuyển” thì web ẩn tin.</p>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="vt-sl" className={NHAN_O}>
                Số người cần
              </label>
              <input id="vt-sl" type="number" min={1} max={99} className={O_NHAP} value={tt.soLuong} onChange={(e) => datTt({ ...tt, soLuong: Number(e.target.value) })} />
            </div>
            <div>
              <label htmlFor="vt-bt" className={NHAN_O}>
                Biểu tượng
              </label>
              <select id="vt-bt" className={O_NHAP} value={v.bieuTuong} onChange={(e) => dat("bieuTuong", e.target.value as ViTriTuyenDung["bieuTuong"])}>
                {KHOA_BIEU_TUONG.map((k) => (
                  <option key={k} value={k}>
                    {TEN_BIEU_TUONG[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="divide-y divide-line-nhat rounded-lg border border-line">
            <label className="flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-sm text-ink">
              <span>
                Tuyển gấp
                <span className="block text-xs text-ink-3">Nhãn đỏ, xếp lên đầu trên web</span>
              </span>
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-brand" checked={!!v.tuyenGap} onChange={(e) => dat("tuyenGap", e.target.checked)} />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-sm text-ink">
              <span>
                Ẩn khỏi Google
                <span className="block text-xs text-ink-3">Vẫn xem được trên web</span>
              </span>
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-brand" checked={!!v.khongIndex} onChange={(e) => dat("khongIndex", e.target.checked)} />
            </label>
          </div>
          {thongTin ? <DsThongTin>{thongTin}</DsThongTin> : null}
        </TheMuc>
        </div>
        {children ? <div className="min-w-0">{children}</div> : null}
      </fieldset>
    </>
  );
}
