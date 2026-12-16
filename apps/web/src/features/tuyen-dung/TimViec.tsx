"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ViTriTuyenDung } from "@kiosk-web/shared/types";
import { locViTri, luaChonLoc, type BoLocViTri } from "@kiosk-web/shared/utils";
import { cuonToi } from "@/components/motion/CuonMuot";
import { NetBieuTuong } from "@/components/ui/BieuTuong";
import { Khoi } from "@/components/ui/Khoi";
import { LOP_BANNER } from "@/components/ui/NoiDungBanner";
import { NutBam } from "@/components/ui/NutBam";
import { OChon, type LuaChon } from "@/components/ui/OChon";
import { PhanTrang } from "@/components/ui/PhanTrang";
import { LOP_BIEU_TUONG_O, ThanhTim } from "@/components/ui/ThanhTim";
import { docTrang, ghiLink } from "@/lib/ghi-link";
import { NutUngTuyen } from "./NutUngTuyen";
import { TheViTri } from "./TheViTri";

const SO_MOT_TRANG = 4;
const LOC_RONG: BoLocViTri = { tuKhoa: "", nganh: "", kinhNghiem: "", luong: "" };

const coTatCa = (ds: string[]): LuaChon[] => [{ giaTri: "", nhan: "Tất cả" }, ...ds.map((x) => ({ giaTri: x, nhan: x }))];

/** Link cũ có thể mang lựa chọn không còn vị trí nào: bỏ qua, để ô chọn và danh sách luôn khớp nhau. */
function locHopLe(ds: ViTriTuyenDung[], tho: BoLocViTri): BoLocViTri {
  const luaChon = luaChonLoc(ds);
  return {
    tuKhoa: tho.tuKhoa,
    nganh: luaChon.nganh.includes(tho.nganh) ? tho.nganh : "",
    kinhNghiem: luaChon.kinhNghiem.includes(tho.kinhNghiem) ? tho.kinhNghiem : "",
    luong: luaChon.luong.includes(tho.luong) ? tho.luong : "",
  };
}

interface TimViecProps {
  ds: ViTriTuyenDung[];
  /** Giá trị ô tìm lấy từ link. */
  locDau: BoLocViTri;
  trangDau: number;
  /** Ảnh nền và chữ của banner, render ở server. */
  children: ReactNode;
}

/**
 * Banner toàn màn hình có thanh tìm việc, và danh sách vị trí chia trang ngay dưới.
 * Kết quả lọc ngay khi gõ, bấm "Tìm việc" thì cuộn xuống danh sách. Ô lọc và số trang ghi lên link nên gửi link là mở đúng kết quả.
 * Form là GET thật tới /tuyen-dung: chưa tải xong JS thì server vẫn lọc được.
 */
export function TimViec({ ds, locDau, trangDau, children }: TimViecProps) {
  const luaChon = luaChonLoc(ds);
  const [loc, setLoc] = useState(() => locHopLe(ds, locDau));
  const [trang, setTrang] = useState(trangDau);
  const danhSach = useRef<HTMLDivElement>(null);
  const ketQua = locViTri(ds, loc);
  const dangLoc = Object.values(loc).some((v) => v.trim() !== "");
  const trangXem = Math.min(trang, Math.max(1, Math.ceil(ketQua.length / SO_MOT_TRANG)));

  // Bấm Quay lại từ trang chi tiết thì Next dùng lại trang cũ, `locDau` không có phần vừa lọc: đọc lại từ link.
  useEffect(() => {
    const tham = new URLSearchParams(location.search);
    const doc = (ten: string) => tham.get(ten) ?? "";
    setLoc(locHopLe(ds, { tuKhoa: doc("q"), nganh: doc("nganh"), kinhNghiem: doc("kinhNghiem"), luong: doc("luong") }));
    setTrang(docTrang(tham.get("trang")));
  }, [ds]);

  function dat(moi: BoLocViTri, trangMoi = 1) {
    setLoc(moi);
    setTrang(trangMoi);
    ghiLink("/tuyen-dung", { q: moi.tuKhoa, nganh: moi.nganh, kinhNghiem: moi.kinhNghiem, luong: moi.luong }, trangMoi);
  }
  const veDanhSach = () => danhSach.current && cuonToi(danhSach.current);

  return (
    <>
      {/* Cao đúng phần màn còn lại dưới header (h-16, sm:h-19). z-1: danh sách của ô chọn nằm trên khối bên dưới. */}
      <section className={`${LOP_BANNER} z-1 min-h-[calc(100svh-var(--cao-header))]`}>
        {children}
        <div className="khung pb-22 sm:pb-16">
          <ThanhTim
            duongDan="/tuyen-dung"
            nhan="Tìm vị trí tuyển dụng"
            nhanO="Tên vị trí"
            goiY="Ví dụ: kỹ sư AI"
            tuKhoa={loc.tuKhoa}
            onDoiTuKhoa={(tuKhoa) => dat({ ...loc, tuKhoa })}
            onTim={veDanhSach}
            nhanNut="Tìm việc"
            lopCot="lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))_auto]"
          >
            <div className="col-span-2 lg:col-span-1">
              <OChon
                kieu="thanh-tim"
                ten="nganh"
                nhan="Ngành nghề"
                ds={coTatCa(luaChon.nganh)}
                giaTri={loc.nganh}
                onDoi={(nganh) => dat({ ...loc, nganh })}
                bieuTuong={<NetBieuTuong khoa="lop" className={LOP_BIEU_TUONG_O} />}
              />
            </div>
            <OChon
              kieu="thanh-tim"
              ten="kinhNghiem"
              nhan="Kinh nghiệm"
              ds={coTatCa(luaChon.kinhNghiem)}
              giaTri={loc.kinhNghiem}
              onDoi={(kinhNghiem) => dat({ ...loc, kinhNghiem })}
              bieuTuong={<NetBieuTuong khoa="bieudo" className={LOP_BIEU_TUONG_O} />}
            />
            <OChon
              kieu="thanh-tim"
              ten="luong"
              nhan="Mức lương"
              ds={coTatCa(luaChon.luong)}
              giaTri={loc.luong}
              onDoi={(luong) => dat({ ...loc, luong })}
              bieuTuong={<NetBieuTuong khoa="vi" className={LOP_BIEU_TUONG_O} />}
            />
          </ThanhTim>
          <p aria-live="polite" className="mt-3 text-sm text-white/85 sm:mt-4">
            {dangLoc ? `${ketQua.length} vị trí phù hợp` : `${ds.length} vị trí đang tuyển`}
          </p>
        </div>
      </section>

      <Khoi>
        <div ref={danhSach} id="vi-tri" className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 sm:mb-7">
          <h2 className="text-2xl leading-tight sm:text-3xl">{dangLoc ? `${ketQua.length} vị trí phù hợp` : "Vị trí đang tuyển"}</h2>
          {dangLoc ? (
            <NutBam kieu="vien" className="min-h-10" onClick={() => dat(LOC_RONG)}>
              Xoá bộ lọc
            </NutBam>
          ) : null}
        </div>
        {ketQua.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-6">
            {ketQua.map((v, i) => (
              <li key={v.id} hidden={Math.floor(i / SO_MOT_TRANG) + 1 !== trangXem}>
                <TheViTri v={v} />
              </li>
            ))}
          </ul>
        ) : null}
        <PhanTrang
          nhan="Phân trang vị trí"
          trang={trangXem}
          tongSo={ketQua.length}
          soMotTrang={SO_MOT_TRANG}
          donVi="vị trí"
          onDoi={(t) => {
            dat(loc, t);
            veDanhSach();
          }}
        />
        {ketQua.length === 0 ? (
          <div className="grid justify-items-center gap-4 rounded-2xl bg-white px-5 py-12 text-center">
            <p className="max-w-[46ch] text-txt">
              {ds.length > 0
                ? "Chưa có vị trí khớp với lựa chọn của bạn. Bạn có thể bỏ bớt điều kiện, hoặc gửi hồ sơ để chúng tôi liên hệ khi có vị trí phù hợp."
                : "Hiện chưa có vị trí nào đang mở. Bạn vẫn có thể gửi hồ sơ, chúng tôi sẽ liên hệ khi có vị trí phù hợp."}
            </p>
            <NutUngTuyen>Gửi hồ sơ</NutUngTuyen>
          </div>
        ) : null}
      </Khoi>
    </>
  );
}
