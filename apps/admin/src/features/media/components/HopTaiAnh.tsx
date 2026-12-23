"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { taiAnh } from "@/features/media/actions";
import { NHAN, oNhap } from "@/features/records/o-sua";
import { baoNoi } from "@/components/common/BaoNoi";
import { ChanHop, HopThoai } from "@/components/common/HopThoai";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CHINH, NUT_NHO, NUT_PHU } from "@/components/common/ui";
import { goiAnToan } from "@/lib/goi-an-toan";

const MB = 1024 * 1024;

interface AnhCho {
  id: number;
  tep: File;
  xem: string;
  alt: string;
  /** Tệp không dùng được (sai loại, quá cỡ): bỏ khỏi danh sách mới tải được. */
  loiTep: string;
  /** Lỗi của lần tải vừa rồi, bấm tải lại được. */
  loiTai: string;
}

const kiemTep = (t: File) => (t.type !== "image/webp" ? "Chỉ nhận ảnh .webp. Đổi ảnh sang .webp rồi chọn lại." : t.size >= MB ? `Ảnh nặng ${(t.size / MB).toFixed(1)} MB. Cần dưới 1 MB.` : "");

/**
 * Hộp tải ảnh lên thư viện: chọn hoặc kéo thả nhiều ảnh, mỗi ảnh một mô tả (bắt buộc). Tải lần lượt từng ảnh;
 * ảnh nào xong thì rời danh sách, ảnh lỗi ở lại kèm lý do để tải lại.
 */
export function HopTaiAnh({ dsThuMuc, dong, xong: khiXong }: { dsThuMuc: string[]; dong: () => void; /** Có ảnh vừa lên thư viện. */ xong?: () => void }) {
  const r = useRouter();
  const [ds, datDs] = useState<AnhCho[]>([]);
  const [thuMuc, datThuMuc] = useState("tai-len");
  const [tienDo, datTienDo] = useState<{ xong: number; tong: number } | null>(null);
  const [keo, datKeo] = useState(false);
  const so = useRef(0);
  const dang = tienDo !== null;

  const dsMoi = useRef(ds);
  useEffect(() => {
    dsMoi.current = ds;
  });
  useEffect(() => () => dsMoi.current.forEach((a) => URL.revokeObjectURL(a.xem)), []);

  const themTep = (tep: File[]) => {
    const moi = tep.map((t) => ({ id: ++so.current, tep: t, xem: URL.createObjectURL(t), alt: "", loiTep: kiemTep(t), loiTai: "" }));
    datDs((cu) => [...cu, ...moi]);
  };
  const bo = (a: AnhCho) => {
    URL.revokeObjectURL(a.xem);
    datDs((cu) => cu.filter((x) => x.id !== a.id));
  };
  const sua = (id: number, m: Partial<AnhCho>) => datDs((cu) => cu.map((x) => (x.id === id ? { ...x, ...m } : x)));

  const taiHet = async () => {
    let xong = 0;
    for (const [i, a] of ds.entries()) {
      datTienDo({ xong: i, tong: ds.length });
      const fd = new FormData();
      fd.set("thuMuc", thuMuc);
      fd.set("alt", a.alt);
      fd.set("tep", a.tep, a.tep.name);
      const kq = await goiAnToan(() => taiAnh(fd));
      if (kq.ok) {
        xong++;
        bo(a);
      } else sua(a.id, { loiTai: kq.loi });
    }
    datTienDo(null);
    if (xong) {
      baoNoi(`Đã tải lên ${xong} ảnh.`);
      r.refresh();
      khiXong?.();
    }
    if (xong === ds.length) dong();
  };

  const coLoiTep = ds.some((a) => a.loiTep);
  const coLoiTai = ds.some((a) => a.loiTai);
  const altDau = ds.find((a) => a.alt.trim())?.alt ?? "";
  const conTrong = ds.some((a) => !a.alt.trim());
  return (
    <HopThoai tieuDe="Tải ảnh lên thư viện" dong={dong} khoaDong={dang} giuKhiBamNgoai rong="max-w-2xl">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!dang) void taiHet();
        }}
      >
        <label
          htmlFor="tai-tep"
          onDragOver={(e) => {
            e.preventDefault();
            datKeo(true);
          }}
          onDragLeave={() => datKeo(false)}
          onDrop={(e) => {
            e.preventDefault();
            datKeo(false);
            if (!dang) themTep([...e.dataTransfer.files]);
          }}
          className={`grid cursor-pointer place-items-center rounded-xl border-2 border-dashed bg-soft/50 p-4 text-center text-sm text-ink-2 transition focus-within:border-brand hover:border-brand hover:text-brand-chu ${ds.length ? "" : "min-h-40"} ${keo ? "border-brand" : "border-line"}`}
        >
          <span>
            <BieuTuong ten="tai-len" className="mx-auto mb-1.5 h-6 w-6" />
            {ds.length ? "Chọn thêm ảnh" : "Bấm để chọn hoặc kéo thả nhiều ảnh"}
            <span className="mt-0.5 block text-xs text-ink-3">Ảnh .webp, mỗi ảnh dưới 1 MB</span>
          </span>
          <input
            id="tai-tep"
            type="file"
            accept="image/webp"
            multiple
            disabled={dang}
            className="sr-only"
            onChange={(e) => {
              themTep([...(e.target.files ?? [])]);
              // Để chọn lại đúng tệp vừa bỏ vẫn nhận.
              e.target.value = "";
            }}
          />
        </label>
        {ds.length ? (
          <div>
            <p className="mb-1 text-xs text-ink-3">{ds.length} ảnh. Mô tả: ảnh chụp gì, dùng cho Google và người khiếm thị.</p>
            <ul className="divide-y divide-line-nhat">
              {ds.map((a) => (
                <li key={a.id} className="flex items-start gap-3 py-2.5">
                  <img src={a.xem} alt="" className="h-16 w-20 shrink-0 nen-caro rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="mb-1 truncate text-xs text-ink-3" title={a.tep.name}>
                      {a.tep.name} · {Math.round(a.tep.size / 1024)} KB
                    </p>
                    {a.loiTep ? null : (
                      <input
                        required
                        maxLength={200}
                        disabled={dang}
                        aria-label={`Mô tả ảnh ${a.tep.name}`}
                        className={oNhap(false)}
                        placeholder="Mô tả ảnh, vd: Khách dùng kiosk tại sảnh bệnh viện"
                        value={a.alt}
                        onChange={(e) => sua(a.id, { alt: e.target.value })}
                      />
                    )}
                    {a.loiTep || a.loiTai ? (
                      <p role="alert" className="mt-1 text-xs text-loi">
                        {a.loiTep || a.loiTai}
                      </p>
                    ) : null}
                  </div>
                  <button type="button" className={NUT_NHO} disabled={dang} onClick={() => bo(a)} aria-label={`Bỏ ảnh ${a.tep.name}`} title="Bỏ ảnh này">
                    <BieuTuong ten="x" />
                  </button>
                </li>
              ))}
            </ul>
            {altDau && conTrong ? (
              <button type="button" disabled={dang} className="text-xs font-medium text-brand-chu hover:underline" onClick={() => datDs((cu) => cu.map((x) => (x.alt.trim() ? x : { ...x, alt: altDau })))}>
                Dùng mô tả “{altDau.length > 40 ? `${altDau.slice(0, 40)}…` : altDau}” cho các ảnh còn trống
              </button>
            ) : null}
          </div>
        ) : null}
        <div>
          <label htmlFor="tai-tm" className={NHAN}>
            Thư mục
          </label>
          <input id="tai-tm" list="ds-thu-muc" disabled={dang} value={thuMuc} onChange={(e) => datThuMuc(e.target.value)} className={oNhap(false)} />
          <datalist id="ds-thu-muc">
            {dsThuMuc.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
        {coLoiTep ? <p className="text-sm text-loi">Bỏ các ảnh không dùng được rồi tải lên.</p> : null}
        <ChanHop>
          <button type="button" className={NUT_PHU} disabled={dang} onClick={dong}>
            Huỷ
          </button>
          <button type="submit" className={NUT_CHINH} disabled={dang || !ds.length || coLoiTep}>
            {tienDo ? `Đang tải ${tienDo.xong + 1}/${tienDo.tong}...` : coLoiTai ? "Tải lại" : ds.length > 1 ? `Tải lên ${ds.length} ảnh` : "Tải lên"}
          </button>
        </ChanHop>
      </form>
    </HopThoai>
  );
}
