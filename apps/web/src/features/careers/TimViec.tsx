"use client";

import { useEffect, useRef, useState } from "react";
import type { ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { locViTri, luaChonLoc, type BoLocViTri } from "@kiosk-ai/shared/utils";
import { cuonToi } from "@/components/motion/CuonMuot";
import { Khoi } from "@/components/ui/Khoi";
import { NutBam } from "@/components/ui/NutBam";
import { OChon, type LuaChon } from "@/components/ui/OChon";
import { PhanTrang } from "@/components/ui/PhanTrang";
import { ThanhTim } from "@/components/ui/ThanhTim";
import { chu } from "@/lib/chu";
import { docTrang, ghiLink, ngheLinkLoc } from "@/lib/ghi-link";
import { NutUngTuyen } from "./NutUngTuyen";
import { TheViTri } from "./TheViTri";

const SO_MOT_TRANG = 4;
const LOC_RONG: BoLocViTri = { tuKhoa: "", nganh: "", kinhNghiem: "", luong: "" };

const coTatCa = (ds: string[]): LuaChon[] => [{ giaTri: "", nhan: chu("Tất cả") }, ...ds.map((x) => ({ giaTri: x, nhan: x }))];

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

/**
 * Danh sách vị trí chia trang, hàng ô lọc nằm ngay trên danh sách. Lọc ngay khi gõ hoặc chọn.
 * Ô lọc và số trang ghi lên link nên gửi link là mở đúng kết quả.
 * Form là GET thật tới /tuyen-dung: bấm lúc chưa tải xong JS thì trang mở lại kèm ô lọc trên link, JS chạy là lọc đúng.
 */
export function TimViec({ ds }: { ds: ViTriTuyenDung[] }) {
  const luaChon = luaChonLoc(ds);
  const [loc, setLoc] = useState(LOC_RONG);
  const [trang, setTrang] = useState(1);
  const danhSach = useRef<HTMLDivElement>(null);
  const ketQua = locViTri(ds, loc);
  const dangLoc = Object.values(loc).some((v) => v.trim() !== "");
  const trangXem = Math.min(trang, Math.max(1, Math.ceil(ketQua.length / SO_MOT_TRANG)));

  // Trang dựng sẵn (ISR), server không biết link nên đọc ở đây. Bấm Quay lại từ trang chi tiết cũng vào đây.
  useEffect(() => {
    const docLink = () => {
      const tham = new URLSearchParams(location.search);
      const doc = (ten: string) => tham.get(ten) ?? "";
      setLoc(locHopLe(ds, { tuKhoa: doc("q"), nganh: doc("nganh"), kinhNghiem: doc("kinhNghiem"), luong: doc("luong") }));
      setTrang(docTrang(tham.get("trang")));
    };
    docLink();
    return ngheLinkLoc("/tuyen-dung", docLink);
  }, [ds]);

  function dat(moi: BoLocViTri, trangMoi = 1) {
    setLoc(moi);
    setTrang(trangMoi);
    ghiLink("/tuyen-dung", { q: moi.tuKhoa, nganh: moi.nganh, kinhNghiem: moi.kinhNghiem, luong: moi.luong }, trangMoi);
  }
  const veDanhSach = () => danhSach.current && cuonToi(danhSach.current);

  return (
    <Khoi className="pt-7 sm:pt-14">
      <div ref={danhSach} id="vi-tri" className="mb-3 flex min-h-10 flex-wrap items-center justify-between gap-x-6 gap-y-2 sm:mb-5">
        <h2 aria-live="polite" className="text-2xl leading-tight sm:text-3xl">
          {dangLoc ? chu("{so} vị trí phù hợp", { so: ketQua.length }) : chu("{so} vị trí đang tuyển", { so: ketQua.length })}
        </h2>
        {dangLoc ? (
          <NutBam kieu="vien" className="min-h-10" onClick={() => dat(LOC_RONG)}>
            {chu("Xoá bộ lọc")}
          </NutBam>
        ) : null}
      </div>
      <ThanhTim
        duongDan="/tuyen-dung"
        nhan={chu("Tìm vị trí tuyển dụng")}
        nhanO={chu("Tên vị trí")}
        goiY={chu("Ví dụ: kỹ sư AI")}
        tuKhoa={loc.tuKhoa}
        onDoiTuKhoa={(tuKhoa) => dat({ ...loc, tuKhoa })}
      >
        <div className="col-span-2 sm:col-span-1">
          <OChon
            kieu="thanh-tim"
            ten="nganh"
            nhan={chu("Ngành nghề")}
            ds={coTatCa(luaChon.nganh)}
            giaTri={loc.nganh}
            onDoi={(nganh) => dat({ ...loc, nganh })}
          />
        </div>
        <OChon
          kieu="thanh-tim"
          ten="kinhNghiem"
          nhan={chu("Kinh nghiệm")}
          ds={coTatCa(luaChon.kinhNghiem)}
          giaTri={loc.kinhNghiem}
          onDoi={(kinhNghiem) => dat({ ...loc, kinhNghiem })}
        />
        <OChon
          kieu="thanh-tim"
          ten="luong"
          nhan={chu("Mức lương")}
          ds={coTatCa(luaChon.luong)}
          giaTri={loc.luong}
          onDoi={(luong) => dat({ ...loc, luong })}
        />
      </ThanhTim>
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
        nhan={chu("Phân trang vị trí")}
        trang={trangXem}
        tongSo={ketQua.length}
        soMotTrang={SO_MOT_TRANG}
        donVi={chu("vị trí")}
        onDoi={(t) => {
          dat(loc, t);
          veDanhSach();
        }}
      />
      {ketQua.length === 0 ? (
        <div className="grid justify-items-center gap-4 rounded-2xl bg-white px-5 py-12 text-center">
          <p className="max-w-[46ch] text-txt">
            {ds.length > 0
              ? chu("Chưa có vị trí khớp với lựa chọn của bạn. Bạn có thể bỏ bớt điều kiện, hoặc gửi hồ sơ để chúng tôi liên hệ khi có vị trí phù hợp.")
              : chu("Hiện chưa có vị trí nào đang mở. Bạn vẫn có thể gửi hồ sơ, chúng tôi sẽ liên hệ khi có vị trí phù hợp.")}
          </p>
          <NutUngTuyen>{chu("Gửi hồ sơ")}</NutUngTuyen>
        </div>
      ) : null}
    </Khoi>
  );
}
