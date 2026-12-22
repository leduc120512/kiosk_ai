"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGiaoDienStore } from "@/stores";
import { laEmail, laySite } from "@kiosk-ai/shared/utils";
import { NutBam } from "@/components/ui/NutBam";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { khiBamLinkLoc } from "@/lib/ghi-link";
import type { MucHeader } from "@/lib/menu";
import { taiHopDangNhap, taiHopLienHe } from "./CacHopTaiSau";
import { taiTruoc } from "./HeaderNut";
import { useDangXuat } from "./NutTaiKhoan";

/** Menu ngang trên desktop không có mục này, ở mobile thêm cho dễ tới. Hàm, gọi lúc dựng. */
const layBangGia = (): MucHeader => ({ nhan: chu("Bảng giá"), duongDan: "/#goi" });

/** Kênh gọi nhanh ở đáy menu. Chưa có số, email thật (laySite().lienHe) thì mở popup liên hệ, giống CtaNoi. Hàm, gọi lúc dựng. */
function layKenh() {
  const { hotline, email } = laySite().lienHe;
  const SO_HOTLINE = hotline.replace(/\D/g, "");
  return [
    {
      nhan: chu("Gọi"),
      href: SO_HOTLINE ? `tel:${SO_HOTLINE}` : undefined,
      net: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
    },
    {
      nhan: chu("Email"),
      href: laEmail(email) ? `mailto:${email}` : undefined,
      net: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3.5 7l8.5 6 8.5-6",
    },
  ];
}

const LOP_CHU_MUC = "flex min-h-15 flex-1 items-center text-left text-xl font-medium tracking-tight";

const LOP_NUT_KENH = "flex min-h-12 items-center justify-center gap-2 rounded-full border border-line text-sm font-medium";

/** Mũi tên cuối dòng: ">" là vào trang; "v" là mở danh sách bên dưới, đang mở thì quay ngược. */
function MuiTen({ xuong, mo }: { xuong?: boolean; mo?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "size-5 flex-none fill-none stroke-mute stroke-2 transition-transform duration-300 [stroke-linecap:round] [stroke-linejoin:round]",
        mo && "rotate-180 stroke-brand",
      )}
    >
      <path d={xuong ? "M6 9l6 6 6-6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

/**
 * Menu cho màn dưới 1168px (73rem): mở toàn màn dưới header, link lớn ở trên, nút liên hệ ở đáy cho gần ngón cái.
 * Mục có trang con: bấm chữ thì vào trang, bấm mũi tên thì đổ danh sách ngay dưới, mỗi lần mở một mục.
 */
export function MenuMobile({ menu }: { menu: MucHeader[] }) {
  const mo = useGiaoDienStore((s) => s.moMenuMobile);
  const datMo = useGiaoDienStore((s) => s.datMenuMobile);
  const batDangNhap = useGiaoDienStore((s) => s.batDangNhap);
  const batLienHe = useGiaoDienStore((s) => s.batLienHe);
  const quanTri = useGiaoDienStore((s) => s.quanTri);
  const dangXuat = useDangXuat();
  const duongDan = usePathname();
  const vo = useRef<HTMLDivElement>(null);
  const [mucMo, datMucMo] = useState<string | null>(null);

  // Đổi trang thì đóng menu.
  useEffect(() => datMo(false), [duongDan, datMo]);

  // Đang mở: khoá cuộn trang phía sau, Esc để đóng, màn rộng ra thành desktop thì tự đóng.
  useEffect(() => {
    if (!mo) return;
    const goc = document.documentElement;
    const phim = (e: KeyboardEvent) => e.key === "Escape" && datMo(false);
    const doiMan = () => vo.current?.offsetParent === null && datMo(false);
    goc.style.overflow = "hidden";
    document.addEventListener("keydown", phim);
    window.addEventListener("resize", doiMan);
    return () => {
      goc.style.overflow = "";
      document.removeEventListener("keydown", phim);
      window.removeEventListener("resize", doiMan);
    };
  }, [mo, datMo]);

  return (
    <div ref={vo} className="min-[73rem]:hidden">
      <button
        type="button"
        className="grid size-10 place-items-center rounded-full border border-line bg-white"
        aria-label={mo ? chu("Đóng menu") : chu("Mở menu")}
        aria-expanded={mo}
        aria-controls="menu-mobile"
        onClick={() => datMo(!mo)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
          <path d={mo ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
      </button>

      <nav
        id="menu-mobile"
        aria-label={chu("Menu chính")}
        inert={!mo}
        data-lenis-prevent
        className={cn(
          "fixed inset-x-0 top-(--cao-header) bottom-0 flex flex-col overflow-y-auto overscroll-contain bg-white transition duration-300",
          mo ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
        )}
      >
        <div className="khung grid pt-2">
          {[...menu, layBangGia()].map((m) => {
            const ds = m.nhom?.[0]?.ds;
            const goc = m.duongDan;
            const dangXem = goc
              ? duongDan === goc || (goc !== "/" && duongDan.startsWith(`${goc}/`))
              : (ds?.some((c) => c.duongDan === duongDan) ?? false);
            const dangMo = mucMo === m.nhan;
            const idDs = `menu-mobile-${goc?.replace(/\W/g, "") || "chinh-sach"}`;
            const thuocTinhNut = { type: "button" as const, "aria-expanded": dangMo, "aria-controls": idDs, onClick: () => datMucMo(dangMo ? null : m.nhan) };
            return (
              <div key={m.nhan} className="border-b border-line">
                <div className="flex items-stretch">
                  {goc ? (
                    <Link
                      href={goc}
                      aria-current={dangXem ? "page" : undefined}
                      // Link tới khối cùng trang không đổi đường dẫn, nên tự đóng ở đây.
                      onClick={(e) => {
                        datMo(false);
                        khiBamLinkLoc(e, goc);
                      }}
                      className={cn(LOP_CHU_MUC, dangXem && "text-brand")}
                    >
                      <span className="flex-1">{m.nhan}</span>
                      {ds ? null : <MuiTen />}
                    </Link>
                  ) : (
                    <button {...thuocTinhNut} className={cn(LOP_CHU_MUC, dangXem && "text-brand")}>
                      <span className="flex-1">{m.nhan}</span>
                      <MuiTen xuong mo={dangMo} />
                    </button>
                  )}
                  {goc && ds ? (
                    <button {...thuocTinhNut} aria-label={dangMo ? chu("Thu gọn danh mục {ten}", { ten: m.nhan }) : chu("Mở danh mục {ten}", { ten: m.nhan })} className="-mr-3 grid w-14 flex-none place-items-center pr-0 pl-2">
                      <MuiTen xuong mo={dangMo} />
                    </button>
                  ) : null}
                </div>
                {ds ? (
                  <div
                    id={idDs}
                    inert={!dangMo}
                    className={cn("grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none", dangMo ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                  >
                    <ul className="overflow-hidden">
                      {ds.map((c) => (
                        <li key={c.duongDan} className="last:pb-3">
                          <Link
                            href={c.duongDan}
                            prefetch={dangMo ? undefined : false}
                            aria-current={duongDan === c.duongDan ? "page" : undefined}
                            onClick={(e) => {
                              datMo(false);
                              khiBamLinkLoc(e, c.duongDan);
                            }}
                            className="flex min-h-11 items-center border-l-2 border-line pl-4 text-base leading-snug text-txt aria-[current=page]:border-brand aria-[current=page]:text-brand"
                          >
                            {c.nhan}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            );
          })}
          {quanTri ? (
            <div className="flex items-center justify-between gap-4">
              <a href="/quan-tri" className="flex min-h-14 items-center font-medium text-brand">
                {chu("Vào trang quản trị")}
              </a>
              <button type="button" className="min-h-14 text-txt" onClick={dangXuat}>
                {chu("Đăng xuất")}
              </button>
            </div>
          ) : (
            <button type="button" className="min-h-14 text-left font-medium text-txt" onClick={batDangNhap} aria-haspopup="dialog" {...taiTruoc(taiHopDangNhap)}>
              {chu("Đăng nhập")}
            </button>
          )}
        </div>
        <div className="khung mt-auto grid gap-2.5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <NutBam className="min-h-13 w-full text-base" onClick={batLienHe} aria-haspopup="dialog" {...taiTruoc(taiHopLienHe)}>
            {chu("Nhận tư vấn miễn phí")}
          </NutBam>
          <div className="grid grid-cols-2 gap-2.5">
            {layKenh().map((k) => {
              const noiDung = (
                <>
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
                    <path d={k.net} />
                  </svg>
                  {k.nhan}
                </>
              );
              return k.href ? (
                <a key={k.nhan} href={k.href} className={LOP_NUT_KENH}>
                  {noiDung}
                </a>
              ) : (
                <button key={k.nhan} type="button" onClick={batLienHe} aria-haspopup="dialog" {...taiTruoc(taiHopLienHe)} className={LOP_NUT_KENH}>
                  {noiDung}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
