"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { demChuDe, dinhDangThang, locBaiViet, thangCoBai, type BoLocBaiViet } from "@kiosk-ai/shared/utils";
import { cuonToi } from "@/components/motion/CuonMuot";
import { Khoi } from "@/components/ui/Khoi";
import { NutBam } from "@/components/ui/NutBam";
import { OChon } from "@/components/ui/OChon";
import { PhanTrang } from "@/components/ui/PhanTrang";
import { ThanhTim } from "@/components/ui/ThanhTim";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { docTrang, ghiLink, ngheLinkLoc } from "@/lib/ghi-link";
import { BiaBai, LOP_THE_CO_BIA } from "./BiaBai";
import { DongMeta } from "./DongMeta";
import { LOP_LUOI_BAI, TheBai, type TomTatBai } from "./TheBai";

const SO_MOT_TRANG = 6;
const LOC_RONG: BoLocBaiViet = { tuKhoa: "", chuDe: "", thang: "" };
/** Lựa chọn "Tất cả" của ô lọc. Hàm để `chu()` chạy lúc dựng. */
const layTatCa = () => ({ giaTri: "", nhan: chu("Tất cả") });

/**
 * Danh sách bài viết chia trang, hàng ô lọc nằm ngay trên danh sách. Lọc ngay khi gõ hoặc chọn. Ô lọc và số trang ghi lên link.
 * Mọi bài đều có link trong HTML (bài ở trang khác thì ẩn) cho SEO.
 */
export function TimBai({ ds }: { ds: TomTatBai[] }) {
  const [loc, setLoc] = useState(LOC_RONG);
  const [trang, setTrang] = useState(1);
  const danhSach = useRef<HTMLDivElement>(null);
  const chuDe = demChuDe(ds);
  const thang = thangCoBai(ds);

  // Trang dựng sẵn (ISR), server không biết link nên đọc ở đây. Lựa chọn không còn bài nào thì bỏ qua.
  // Chọn chủ đề ở menu header khi đang ở trang này thì đọc lại (ngheLinkLoc).
  useEffect(() => {
    const docLink = () => {
      const tham = new URLSearchParams(location.search);
      const doc = (ten: string, hopLe: string[]) => hopLe.find((x) => x === tham.get(ten)) ?? "";
      setLoc({ tuKhoa: tham.get("q") ?? "", chuDe: doc("chuDe", demChuDe(ds).map((c) => c.ten)), thang: doc("thang", thangCoBai(ds)) });
      setTrang(docTrang(tham.get("trang")));
    };
    docLink();
    return ngheLinkLoc("/tin-tuc", (tuMenu) => {
      docLink();
      if (tuMenu && danhSach.current) cuonToi(danhSach.current);
    });
  }, [ds]);

  const dangLoc = Object.values(loc).some((v) => v.trim() !== "");
  const ketQua = locBaiViet(ds, loc);
  // Đang lọc thì mọi bài như nhau; không lọc thì bài nổi bật đứng riêng ở trang 1.
  const noiBat = dangLoc ? undefined : ds.find((b) => b.noiBat);
  const trongLuoi = ketQua.filter((b) => b !== noiBat);
  const trangXem = Math.min(trang, Math.max(1, Math.ceil(trongLuoi.length / SO_MOT_TRANG)));

  function dat(moi: BoLocBaiViet, trangMoi = 1) {
    setLoc(moi);
    setTrang(trangMoi);
    ghiLink("/tin-tuc", { q: moi.tuKhoa, chuDe: moi.chuDe, thang: moi.thang }, trangMoi);
  }
  const veDanhSach = () => danhSach.current && cuonToi(danhSach.current);

  return (
    <Khoi className="pt-7 sm:pt-14">
      <div ref={danhSach} className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-x-6 gap-y-2 sm:mb-5">
        <h2 aria-live="polite" className="text-2xl leading-tight sm:text-3xl">
          {dangLoc ? chu("{so} bài phù hợp", { so: ketQua.length }) : chu("Bài viết mới")}
        </h2>
        {dangLoc ? (
          <NutBam kieu="vien" className="min-h-10" onClick={() => dat(LOC_RONG)}>
            {chu("Xoá bộ lọc")}
          </NutBam>
        ) : null}
      </div>
      <ThanhTim
        duongDan="/tin-tuc"
        nhan={chu("Tìm bài viết")}
        nhanO={chu("Từ khoá")}
        goiY={chu("Ví dụ: hoá đơn, chatbot")}
        tuKhoa={loc.tuKhoa}
        onDoiTuKhoa={(tuKhoa) => dat({ ...loc, tuKhoa })}
      >
        <OChon
          kieu="thanh-tim"
          ten="chuDe"
          nhan={chu("Chủ đề")}
          ds={[layTatCa(), ...chuDe.map(({ ten, so }) => ({ giaTri: ten, nhan: `${ten} (${so})` }))]}
          giaTri={loc.chuDe}
          onDoi={(v) => dat({ ...loc, chuDe: v })}
        />
        <OChon
          kieu="thanh-tim"
          ten="thang"
          nhan={chu("Thời gian")}
          ds={[layTatCa(), ...thang.map((x) => ({ giaTri: x, nhan: dinhDangThang(x) }))]}
          giaTri={loc.thang}
          onDoi={(v) => dat({ ...loc, thang: v })}
        />
      </ThanhTim>

      {noiBat ? (
        <article
          hidden={trangXem > 1}
          className={cn(
            "group relative mb-2.5 grid overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:border-brand-vien hover:shadow-2xl hover:shadow-ink/10 sm:mb-14 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] sm:rounded-3xl",
            LOP_THE_CO_BIA,
          )}
        >
          <BiaBai b={noiBat} sizes="(min-width: 40rem) 46vw, 100vw" className="h-44 sm:h-auto sm:min-h-96" />
          <div className="grid content-center justify-items-start gap-2 p-4 sm:gap-4 sm:p-12">
            <DongMeta b={noiBat} />
            <h3 className="text-lg leading-snug sm:text-[1.75rem]">
              <Link href={`/tin-tuc/${noiBat.slug}`} className="after:absolute after:inset-0">
                {noiBat.tieuDe}
              </Link>
            </h3>
            <p className="line-clamp-2 text-sm text-txt sm:line-clamp-none sm:text-base">{noiBat.tomTat}</p>
            <span
              aria-hidden="true"
              className="mt-1 hidden min-h-11 items-center rounded-full border border-line px-5 text-sm font-medium transition group-hover:border-ink sm:inline-flex"
            >
              {chu("Đọc bài viết")}
            </span>
          </div>
        </article>
      ) : null}

      <div className={LOP_LUOI_BAI}>
        {trongLuoi.map((b, i) => (
          <div key={b.slug} hidden={Math.floor(i / SO_MOT_TRANG) + 1 !== trangXem}>
            <TheBai b={b} />
          </div>
        ))}
      </div>
      {ketQua.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white px-5 py-12 text-center text-txt">
          {ds.length > 0 ? chu("Chưa có bài nào khớp. Bạn thử từ khoá khác hoặc bỏ bớt điều kiện.") : chu("Chưa có bài viết nào.")}
        </p>
      ) : null}
      <PhanTrang
        nhan={chu("Phân trang bài viết")}
        trang={trangXem}
        tongSo={trongLuoi.length}
        soMotTrang={SO_MOT_TRANG}
        donVi={chu("bài viết")}
        onDoi={(t) => {
          dat(loc, t);
          veDanhSach();
        }}
      />
    </Khoi>
  );
}
