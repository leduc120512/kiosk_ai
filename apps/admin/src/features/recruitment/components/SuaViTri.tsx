"use client";

import { useRouter } from "next/navigation";
import { loiTheoO, luuViTriSchema } from "@kiosk-ai/shared/schema";
import { homNayVn } from "@kiosk-ai/shared/utils";
import { useState, useTransition } from "react";
import type { ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { luuViTri } from "@/features/recruitment/actions";
import { KHOA_BIEU_TUONG, TEN_BIEU_TUONG, TT_VI_TRI } from "@/lib/trang-thai";
import { baoNoi } from "@/components/common/BaoNoi";
import { CanhBaoRoi } from "@/components/common/CanhBaoRoi";
import { CanhBaoChuNhap } from "@/components/common/CanhBaoChuNhap";
import { LoiO, toiOSai } from "@/components/common/LoiO";
import { HopXacNhan } from "@/components/common/HopThoai";
import { ThanhLuu } from "@/components/common/ThanhLuu";
import { ONgay } from "@/components/common/ONgay";
import { NHAN_O, O_NHAP } from "@/components/common/ui";
import { DsThongTin, HINH_THUC, TheMuc } from "./ChiTiet";
import { useTranhDe } from "@/components/common/tranh-de";
import type { KetQua } from "@/lib/kieu";

/** Đọc số người dùng gõ ("15", "15,5"). Ô trống là undefined, gõ sai là NaN để schema báo, không âm thầm bỏ giá trị. */
function docSo(chu: string): number | undefined {
  const g = chu.trim();
  if (!g) return undefined;
  return /^\d+([.,]\d+)?$/.test(g) ? Number(g.replace(",", ".")) : NaN;
}
/** Viết lại cho gọn khi rời ô: "05" thành "5". Gõ sai thì giữ nguyên để người dùng sửa. */
const vietGon = (chu: string) => {
  const so = docSo(chu);
  return so === undefined ? "" : Number.isNaN(so) ? chu : String(so).replace(".", ",");
};
const chuSo = (so: number | undefined) => (so === undefined ? "" : String(so).replace(".", ","));

/** Ô nào trên form ứng với đường nào trong schema (báo lỗi sau khi rời ô hoặc bấm Lưu). */
const O_CUA: Record<string, string> = {
  "vt-ten": "giaTri.ten",
  "vt-pb": "giaTri.phongBan",
  "vt-dd": "giaTri.diaDiem",
  "vt-kn": "giaTri.kinhNghiem",
  "vt-tu": "giaTri.luong",
  "vt-den": "giaTri.luong",
  "vt-han": "giaTri.hanNop",
  "vt-viecLam": "giaTri.viecLam",
  "vt-yeuCau": "giaTri.yeuCau",
  "vt-diemCong": "giaTri.diemCong",
  "vt-ld": "lyDo",
  "vt-sl": "soLuong",
};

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
  const [tt, datTt] = useState({ trangThai, soLuong: String(soLuong), lyDo });
  const [luong, datLuong] = useState({ tu: chuSo(dau.luong?.tu), den: chuSo(dau.luong?.den) });
  const [cham, datCham] = useState<ReadonlySet<string>>(new Set());
  const [daBam, datDaBam] = useState(false);
  const [dang, batDau] = useTransition();
  const dat = <K extends keyof ViTriTuyenDung>(k: K, x: ViTriTuyenDung[K]) => datV((c) => ({ ...c, [k]: x }));
  const doi = JSON.stringify(v) !== JSON.stringify(dau) || luong.tu !== chuSo(dau.luong?.tu) || luong.den !== chuSo(dau.luong?.den) || tt.trangThai !== trangThai || tt.soLuong !== String(soLuong) || tt.lyDo !== lyDo;
  const [hoi, datHoi] = useState(false);
  const quaHan = tt.trangThai === "dang-tuyen" && !!v.hanNop && v.hanNop.slice(0, 10) < homNayVn();
  const dongLai = tt.trangThai === "da-dong" && trangThai !== "da-dong" && chuaXong > 0;
  const tu = docSo(luong.tu);
  const den = docSo(luong.den);
  const giaTri: ViTriTuyenDung = { ...v, hanNop: v.hanNop.slice(0, 10), luong: tu === undefined && den === undefined ? undefined : { tu: tu ?? NaN, ...(den === undefined ? {} : { den }) } };
  const gui = { giaTri, trangThai: tt.trangThai, soLuong: docSo(tt.soLuong) ?? NaN, lyDo: tt.lyDo };
  const moiLoi = loiTheoO(luuViTriSchema, gui);
  /** Câu báo của một ô, kể cả lỗi nằm sâu hơn (từng dòng, lương từ/đến). */
  const loi = (id: string): string | undefined => {
    const d = O_CUA[id];
    if (!d || !(daBam || cham.has(id))) return undefined;
    if (d === "giaTri.luong" && tu === undefined && den !== undefined) return "Có “Đến” thì nhập cả “Từ”.";
    return moiLoi[d] ?? Object.entries(moiLoi).find(([k]) => k.startsWith(`${d}.`))?.[1];
  };
  const o = (id: string) => ({ id, "aria-invalid": !!loi(id), className: `${O_NHAP} ${loi(id) ? "!border-loi" : ""}` });
  // Còn ô sai là khoá nút Lưu. Câu báo dưới từng ô chỉ hiện khi đã rời ô đó hoặc bấm "ô chưa đúng".
  const soLoi = doi ? Object.keys(moiLoi).length : 0;
  const toiLoi = () => {
    datDaBam(true);
    window.setTimeout(toiOSai, 50);
  };
  const webNgay = dangHien || tt.trangThai === "dang-tuyen";
  const { tranh, hop } = useTranhDe();
  const goi = () => tranh(luuLen);
  const luuLen = async (luuDe: boolean): Promise<KetQua> => {
    const kq = await luuViTri(idCu, { ...gui, nen: luuDe ? undefined : nen });
    if (!kq.ok) return kq;
    if (kq.id !== idCu) r.replace(`/tuyen-dung/${kq.id}`);
    else r.refresh();
    return { ok: true, thongBao: kq.thongBao };
  };
  const luu = () => {
    if (Object.keys(moiLoi).length) return toiLoi();
    // Không có bản nháp: lưu là web đổi ngay, nên hỏi lại.
    if (webNgay || dongLai) return datHoi(true);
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
      <textarea {...o(`vt-${k}`)} rows={5} value={v[k].join("\n")} onChange={(e) => dat(k, e.target.value.split("\n"))} />
      <LoiO chu={loi(`vt-${k}`)} />
    </div>
  );
  return (
    <>
      <CanhBaoRoi khi={doi && !dang} />
      {hop}
      {hoi ? (
        <HopXacNhan tieuDe={dongLai ? "Đóng vị trí này?" : "Lưu và đổi web ngay?"} nut={dongLai ? "Đóng vị trí" : "Lưu, đổi web ngay"} lam={goi} dong={() => datHoi(false)}>
          {dongLai ? (
            <p>
              Còn {chuaXong} hồ sơ chưa có kết quả (Đạt hoặc Không đạt). Đóng vị trí thì web ẩn tin ngay, các hồ sơ đó vẫn giữ nguyên để xử lý tiếp.
            </p>
          ) : (
            <>
              <p>{tt.trangThai === "dang-tuyen" ? "Khách thấy tin tuyển dụng theo bản vừa sửa ngay sau khi lưu." : "Tin đang hiện trên web sẽ ẩn ngay sau khi lưu."}</p>
              <CanhBaoChuNhap giaTri={giaTri} />
            </>
          )}
        </HopXacNhan>
      ) : null}
      <ThanhLuu soLoi={soLoi} toiLoi={toiLoi} webNgay={webNgay} tt={doi ? "chua-luu" : dangHien ? "da-xuat-ban" : null} dang={dang} luu={{ lam: luu, tat: !doi }} />
      {/* Khoá trong lúc lưu: lưu xong form dựng lại theo bản mới, chữ gõ xen vào sẽ mất. */}
      <fieldset disabled={dang} onBlur={(e) => e.target.id && datCham((c) => (c.has(e.target.id) ? c : new Set(c).add(e.target.id)))} className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <TheMuc icon="tin" ten="Tin tuyển dụng trên web" than="space-y-4 p-5">
            <div>
              <label htmlFor="vt-ten" className={NHAN_O}>
                Tên vị trí <span className="text-loi">*</span>
              </label>
              <input {...o("vt-ten")} value={v.ten} onChange={(e) => dat("ten", e.target.value)} />
                <LoiO chu={loi("vt-ten")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="vt-pb" className={NHAN_O}>
                  Ngành nghề
                </label>
                <input {...o("vt-pb")} value={v.phongBan} onChange={(e) => dat("phongBan", e.target.value)} />
                <LoiO chu={loi("vt-pb")} />
              </div>
              <div>
                <label htmlFor="vt-dd" className={NHAN_O}>
                  Nơi làm việc
                </label>
                <input {...o("vt-dd")} value={v.diaDiem} onChange={(e) => dat("diaDiem", e.target.value)} />
                <LoiO chu={loi("vt-dd")} />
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
                <input {...o("vt-kn")} value={v.kinhNghiem} onChange={(e) => dat("kinhNghiem", e.target.value)} />
                <LoiO chu={loi("vt-kn")} />
              </div>
              <div>
                <span className={NHAN_O}>Lương (triệu/tháng)</span>
                <div className="flex items-center gap-2">
                  <input
                    {...o("vt-tu")}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label="Lương từ"
                    placeholder="Từ"
                    value={luong.tu}
                    onChange={(e) => datLuong({ ...luong, tu: e.target.value })}
                    onBlur={() => datLuong({ ...luong, tu: vietGon(luong.tu) })}
                  />
                  <input
                    {...o("vt-den")}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label="Lương đến"
                    placeholder="Đến"
                    value={luong.den}
                    onChange={(e) => datLuong({ ...luong, den: e.target.value })}
                    onBlur={() => datLuong({ ...luong, den: vietGon(luong.den) })}
                  />
                </div>
                <LoiO chu={loi("vt-den") ?? loi("vt-tu")} />
                <p className="mt-1 text-xs text-ink-3">Để trống là thoả thuận.</p>
              </div>
              <div>
                <label htmlFor="vt-han" className={NHAN_O}>
                  Hạn nộp
                </label>
                <ONgay {...o("vt-han")} min={tt.trangThai === "dang-tuyen" ? homNayVn() : undefined} value={v.hanNop.slice(0, 10)} onChange={(e) => dat("hanNop", e.target.value)} />
                <LoiO chu={quaHan ? "Hạn nộp phải từ hôm nay trở đi. Đã qua hạn thì web không hiện tin này." : loi("vt-han")} />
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
              <input {...o("vt-ld")} value={tt.lyDo} onChange={(e) => datTt({ ...tt, lyDo: e.target.value })} placeholder="Đủ người, dừng ngân sách..." />
              <LoiO chu={loi("vt-ld")} />
              <p className="mt-1 text-xs text-ink-3">Vị trí không “Đang tuyển” thì web ẩn tin.</p>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="vt-sl" className={NHAN_O}>
                Số người cần
              </label>
              <input {...o("vt-sl")} type="text" inputMode="numeric" autoComplete="off" value={tt.soLuong} onChange={(e) => datTt({ ...tt, soLuong: e.target.value })} onBlur={() => datTt({ ...tt, soLuong: vietGon(tt.soLuong) })} />
              <LoiO chu={loi("vt-sl")} />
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
