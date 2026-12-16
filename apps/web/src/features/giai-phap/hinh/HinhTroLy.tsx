"use client";

import { useState } from "react";
import { BongChat } from "@/components/ui/BongChat";
import { cn } from "@/lib/cn";
import { HuongDan, type BuocHuongDan } from "./HuongDan";
import { CuaSo, NutGoiY } from "./KhungHinh";

type TrangThai = "da-xuat" | "cho-duyet" | "nhap";
/** Chỗ trợ lý khoanh vàng: nút "Tạo phiếu" hoặc một dòng phiếu (theo mã). Đều hiện được cả khi khung hẹp. */
type ChoKhoanh = "tao-phieu" | `phieu:${string}`;

/** Chữ trong hình, gom một chỗ để sau này tách ra i18n. */
const CHU = {
  tenCuaSo: "Quản lý kho",
  menu: ["Tổng quan", "Kho hàng", "Đơn hàng", "Khách hàng", "Báo cáo"],
  tieuDe: "Phiếu xuất",
  timKiem: "Tìm mã phiếu",
  xuatExcel: "Xuất Excel",
  taoPhieu: "Tạo phiếu",
  trangThai: { "da-xuat": "Đã xuất", "cho-duyet": "Chờ duyệt", nhap: "Nháp" } satisfies Record<TrangThai, string>,
  goiY: "Bấm thử một câu hỏi",
  huongDan: ["Người dùng hỏi ngay trong phần mềm", "AI khoanh đúng nút cần bấm", "Hỏi tiếp, AI chỉ đúng dòng phiếu"],
};
/** Mục menu đang mở (Kho hàng). */
const MENU_DANG_MO = 1;

const PHIEU: { ma: string; noiNhan: string; trangThai: TrangThai }[] = [
  { ma: "PX-0418", noiNhan: "Chi nhánh Thủ Đức", trangThai: "cho-duyet" },
  { ma: "PX-0417", noiNhan: "Đại lý Biên Hoà", trangThai: "da-xuat" },
  { ma: "PX-0416", noiNhan: "Cửa hàng Quận 7", trangThai: "da-xuat" },
  { ma: "PX-0415", noiNhan: "Chi nhánh Hà Đông", trangThai: "nhap" },
];

/** Câu hỏi mẫu. `traLoi`: phần giữa in đậm. Câu đầu là trạng thái lúc chưa bấm. */
const CAU_HOI: { hoi: string; traLoi: [string, string, string]; khoanh: ChoKhoanh }[] = [
  {
    hoi: "Tạo phiếu xuất ở đâu?",
    traLoi: ["Bấm ", "Tạo phiếu", " ở góc phải, chọn kho xuất. Mình đã khoanh vàng."],
    khoanh: "tao-phieu",
  },
  {
    hoi: "Phiếu nào đang chờ duyệt?",
    traLoi: ["Phiếu ", "PX-0418", " đi Chi nhánh Thủ Đức đang chờ quản lý kho duyệt."],
    khoanh: "phieu:PX-0418",
  },
  {
    hoi: "Hàng đi Biên Hoà xuất chưa?",
    traLoi: ["Rồi, phiếu ", "PX-0417", " đã xuất kho, đang trên đường giao."],
    khoanh: "phieu:PX-0417",
  },
];

const LOP_TRANG_THAI: Record<TrangThai, string> = {
  "da-xuat": "bg-thanh-cong-nhat text-thanh-cong-dam",
  "cho-duyet": "bg-highlight-nhat text-ink",
  nhap: "bg-soft text-mute",
};

/**
 * Trợ lý trong phần mềm kho. Chưa bấm: câu hỏi đầu, nút "Tạo phiếu" khoanh vàng.
 * Khách bấm câu hỏi mẫu: trợ lý trả lời và khoanh đúng nút hoặc dòng phiếu cần xem.
 */
export function HinhTroLy() {
  const [chon, setChon] = useState(0);
  const [daBam, setDaBam] = useState(false);
  const cau = CAU_HOI[chon] ?? CAU_HOI[0]!;
  const lopMoi = daBam ? "animate-hien-vao motion-reduce:animate-none" : "";
  const chonCau = (i: number) => {
    setChon(i);
    setDaBam(true);
  };
  const buocHuongDan: BuocHuongDan[] = [
    { chu: CHU.huongDan[0] ?? "", dich: "cau-0", lam: () => chonCau(0) },
    { chu: CHU.huongDan[1] ?? "", dich: "tao-phieu", bam: false, dung: 2000 },
    { chu: CHU.huongDan[2] ?? "", dich: "cau-1", lam: () => chonCau(1), dung: 2600 },
  ];

  return (
    <HuongDan
      buoc={buocHuongDan}
      datLai={() => {
        setChon(0);
        setDaBam(false);
      }}
      className="max-w-152"
    >
      <CuaSo ten={CHU.tenCuaSo} className="max-w-152">
        <div className="grid min-h-76 grid-cols-[minmax(0,1fr)_minmax(0,11rem)] @md:grid-cols-[7rem_minmax(0,1fr)_minmax(0,12rem)]">
          <div className="hidden content-start gap-1 border-r border-line px-2.5 py-3 text-xs whitespace-nowrap text-txt @md:grid">
            {CHU.menu.map((m, i) => (
              <span key={m} className={i === MENU_DANG_MO ? "rounded-lg bg-brand-nhat px-2 py-1.25 font-semibold text-brand" : "px-2 py-1.25"}>
                {m}
              </span>
            ))}
          </div>
          <div className="p-3.5">
            <p className="text-sm font-semibold">{CHU.tieuDe}</p>
            <div className="mt-2.5 flex items-center justify-end gap-2 text-xs whitespace-nowrap">
              <span className="hidden h-7.5 min-w-0 flex-1 truncate rounded-lg border border-line px-2.25 leading-7 text-mute @md:block">{CHU.timKiem}</span>
              <span className="hidden rounded-lg border border-line px-2.25 py-1.25 @md:block">{CHU.xuatExcel}</span>
              <span data-hd="tao-phieu" className={cn("rounded-lg bg-brand px-2.25 py-1.25 font-medium text-white", cau.khoanh === "tao-phieu" && "khoanh-vang")}>
                {CHU.taoPhieu}
              </span>
            </div>
            <div className="mt-3 grid text-xs whitespace-nowrap">
              {PHIEU.map((p) => (
                <span
                  key={p.ma}
                  className={cn(
                    "flex items-center gap-2 border-b border-line px-1 py-2 last:border-b-0",
                    cau.khoanh === `phieu:${p.ma}` && "khoanh-vang rounded-lg",
                  )}
                >
                  <b className="font-medium">{p.ma}</b>
                  <span className="hidden min-w-0 flex-1 truncate text-mute @md:block">{p.noiNhan}</span>
                  <span className={cn("ml-auto rounded-full px-1.75 py-0.5 text-[0.6875rem] font-medium", LOP_TRANG_THAI[p.trangThai])}>
                    {CHU.trangThai[p.trangThai]}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div className="grid content-end gap-2 border-l border-line bg-soft/50 p-3">
            {/* Đổi key để bong bóng mới hiện lại khi khách chọn câu khác. */}
            {/* Cao tối thiểu đủ cho câu trả lời dài nhất, đổi câu không làm khung nhảy. */}
            <div key={chon} aria-live="polite" className="grid min-h-44 content-end gap-2">
              <BongChat cuaToi className={cn("px-3 py-2 text-[0.8125rem]", lopMoi)}>
                {cau.hoi}
              </BongChat>
              <BongChat tt={1} className={cn("px-3 py-2 text-[0.8125rem] [animation-delay:0.35s]", lopMoi)}>
                {cau.traLoi[0]}
                <b>{cau.traLoi[1]}</b>
                {cau.traLoi[2]}
              </BongChat>
            </div>
            <div role="group" aria-label={CHU.goiY} className="mt-1 grid gap-1.5 border-t border-line pt-2.5">
              {CAU_HOI.map((c, i) => (
                <NutGoiY
                  key={c.hoi}
                  hd={`cau-${i}`}
                  dangChon={i === chon}
                  onClick={() => chonCau(i)}
                  className="justify-self-start"
                >
                  {c.hoi}
                </NutGoiY>
              ))}
            </div>
          </div>
        </div>
      </CuaSo>
    </HuongDan>
  );
}
