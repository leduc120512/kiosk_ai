"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { SoDem } from "@/features/dashboard/queries";
import { boDau } from "@kiosk-ai/shared/utils";
import { BieuTuong } from "./bieu-tuong";
import { IconThanhBen, type TenIcon } from "./icon-thanh-ben";

/*
 * THANH BÊN chia nhóm theo việc: Nội dung web | Khách & ứng viên | Hệ thống.
 * - Mỗi mục bấm một lần là tới; chỉ mục có mục con thật (Liên hệ, Tuyển dụng) mới có mũi tên xổ.
 * - Số cạnh mục chỉ hiện khi có việc cần làm (yêu cầu mới, hồ sơ mới, nháp chưa xuất bản), không ghi tổng số bản ghi.
 * - Nút tạo mới (viết bài, thêm vị trí) nằm trong trang danh sách, không nằm ở đây.
 */

type Dem = { n: number; kieu: "cam" | "tim"; tip: string } | null;

interface MucCon {
  ten: string;
  href: string;
  /** Mục đang mở khi đường dẫn và tham số khớp. */
  khop: (duong: string, sp: URLSearchParams) => boolean;
}

interface Muc extends MucCon {
  ic: TenIcon;
  dem?: (s: SoDem) => Dem;
  con?: MucCon[];
}

const tab = (sp: URLSearchParams) => sp.get("tab") ?? "";
const trong = (goc: string) => (d: string) => d === goc || d.startsWith(`${goc}/`);
const nhap = (n: number, tip: string): Dem => (n ? { n, kieu: "cam", tip } : null);
const moi = (n: number, tip: string): Dem => (n ? { n, kieu: "tim", tip } : null);

const NHOM: { ten: string; muc: Muc[] }[] = [
  { ten: "", muc: [{ ten: "Bảng tin", href: "/", ic: "bang-tin", khop: (d) => d === "/" }] },
  {
    ten: "Nội dung web",
    muc: [
      { ten: "Trang", href: "/noi-dung", ic: "trang", khop: trong("/noi-dung"), dem: (s) => nhap(s.nhapNoiDung, "chỗ sửa chưa xuất bản") },
      { ten: "Giải pháp", href: "/giai-phap", ic: "giai-phap", khop: trong("/giai-phap"), dem: (s) => nhap(s.nhapGiaiPhap, "giải pháp có nháp chưa xuất bản") },
      { ten: "Bài viết", href: "/bai-viet", ic: "bai-viet", khop: trong("/bai-viet"), dem: (s) => nhap(s.baiNhap, "bài nháp") },
      { ten: "Chính sách", href: "/chinh-sach", ic: "chinh-sach", khop: trong("/chinh-sach"), dem: (s) => nhap(s.nhapChinhSach, "chính sách có nháp chưa xuất bản") },
      { ten: "Menu & Footer", href: "/menu", ic: "menu", khop: trong("/menu") },
      { ten: "Thư viện ảnh", href: "/thu-vien", ic: "anh", khop: trong("/thu-vien") },
    ],
  },
  {
    ten: "Khách & ứng viên",
    muc: [
      {
        ten: "Liên hệ",
        href: "/lien-he",
        ic: "lien-he",
        khop: trong("/lien-he"),
        dem: (s) => moi(s.yeuCauMoi, "yêu cầu mới chưa xử lý"),
        con: [
          { ten: "Yêu cầu tư vấn", href: "/lien-he", khop: (d, sp) => trong("/lien-he")(d) && tab(sp) !== "nhan-tin" },
          { ten: "Đăng ký nhận tin", href: "/lien-he?tab=nhan-tin", khop: (d, sp) => d === "/lien-he" && tab(sp) === "nhan-tin" },
        ],
      },
      {
        ten: "Tuyển dụng",
        href: "/tuyen-dung",
        ic: "vi-tri",
        khop: trong("/tuyen-dung"),
        dem: (s) => moi(s.hoSoMoi, "hồ sơ mới chưa xem"),
        con: [
          {
            ten: "Vị trí tuyển dụng",
            href: "/tuyen-dung",
            khop: (d, sp) => trong("/tuyen-dung")(d) && !trong("/tuyen-dung/ho-so")(d) && !["ho-so", "lich"].includes(tab(sp)),
          },
          { ten: "Hồ sơ ứng tuyển", href: "/tuyen-dung?tab=ho-so", khop: (d, sp) => (d === "/tuyen-dung" && tab(sp) === "ho-so") || trong("/tuyen-dung/ho-so")(d) },
          { ten: "Lịch phỏng vấn", href: "/tuyen-dung?tab=lich", khop: (d, sp) => d === "/tuyen-dung" && tab(sp) === "lich" },
        ],
      },
    ],
  },
  {
    ten: "Hệ thống",
    muc: [
      { ten: "Thông tin & SEO", href: "/thong-tin", ic: "thong-tin", khop: trong("/thong-tin") },
      { ten: "Tài khoản", href: "/tai-khoan", ic: "tai-khoan", khop: trong("/tai-khoan") },
      { ten: "Nhật ký", href: "/nhat-ky", ic: "nhat-ky", khop: trong("/nhat-ky") },
    ],
  },
];

const MAU_DEM = { cam: "bg-tone-orange text-tone-orange-fg", tim: "bg-brand text-tren-brand" };

function NhanDem({ d }: { d: Dem }) {
  if (!d) return null;
  return (
    <span title={`${d.n} ${d.tip}`} className={`grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-[0.6875rem] font-semibold tabular-nums ${MAU_DEM[d.kieu]}`}>
      {d.n}
      <span className="sr-only"> {d.tip}</span>
    </span>
  );
}

/** Thanh bên của module Quản lý website. ngang = dải cuộn ngang trên điện thoại. */
export function NavQuanLy({ so, ngang = false }: { so: SoDem | null; ngang?: boolean }) {
  const duong = usePathname();
  const sp = useSearchParams();
  const [tim, datTim] = useState("");
  // Mục người dùng tự xổ, tự gập; chưa bấm thì mục đang mở tự xổ.
  const [xo, datXo] = useState<Record<string, boolean>>({});
  const q = boDau(tim.trim());
  const khopTim = (ten: string) => boDau(ten).includes(q);

  if (ngang)
    return (
      <nav aria-label="Mục quản lý website" className="cuon-manh flex gap-1 overflow-x-auto px-3 py-2">
        {NHOM.flatMap((n) => n.muc).map((m) => {
          const mo = m.khop(duong, sp);
          return (
            <Link key={m.href} href={m.href} aria-current={mo ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm whitespace-nowrap ${mo ? "bg-brand-nhat font-medium text-brand-chu" : "text-ink-2"}`}>
              {m.ten}
            </Link>
          );
        })}
      </nav>
    );

  const nhom = NHOM.map((n) => ({ ...n, muc: n.muc.filter((m) => !q || khopTim(n.ten) || khopTim(m.ten) || m.con?.some((c) => khopTim(c.ten))) })).filter((n) => n.muc.length);

  return (
    <>
      <div className="px-3 pb-2">
        <label className="relative block">
          <span className="sr-only">Tìm trong mục</span>
          <BieuTuong ten="tim" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input value={tim} onChange={(e) => datTim(e.target.value)} placeholder="Tìm trong mục" className="h-9 w-full rounded-lg border border-line bg-the pr-3 pl-9 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none" />
        </label>
      </div>
      <nav aria-label="Mục quản lý website" className="cuon-manh flex-1 overflow-y-auto px-3 pb-3 text-sm">
        {nhom.map((n) => (
          <div key={n.ten} className={n.ten ? "mt-3" : ""}>
            {n.ten ? <p className="px-3 pb-1 text-xs font-medium text-ink-3">{n.ten}</p> : null}
            <ul aria-label={n.ten || undefined} className="space-y-0.5">
              {n.muc.map((m) => {
                const mo = m.khop(duong, sp);
                const hienCon = !!m.con && (!!q || (xo[m.href] ?? mo));
                return (
                  <li key={m.href}>
                    <div className={`flex items-center rounded-lg transition ${mo ? "bg-brand-nhat font-medium text-brand-chu" : "text-ink-2 hover:bg-soft hover:text-ink"}`}>
                      <Link href={m.href} aria-current={mo && !m.con ? "page" : undefined} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-1.5">
                        <IconThanhBen ten={m.ic} className={`h-5 w-5 shrink-0 ${mo ? "" : "text-brand"}`} />
                        <span className="flex-1 truncate">{m.ten}</span>
                        <NhanDem d={so && m.dem ? m.dem(so) : null} />
                      </Link>
                      {m.con ? (
                        <button type="button" aria-expanded={hienCon} aria-label={`Mục con của ${m.ten}`} onClick={() => datXo((c) => ({ ...c, [m.href]: !hienCon }))} className="mr-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-3 hover:text-ink">
                          <BieuTuong ten="down" className={`h-3.5 w-3.5 transition-transform ${hienCon ? "rotate-180" : ""}`} />
                        </button>
                      ) : null}
                    </div>
                    {hienCon ? (
                      <ul className="mt-0.5 ml-[1.375rem] space-y-0.5 border-l border-line pl-3">
                        {m.con
                          ?.filter((c) => !q || khopTim(c.ten) || khopTim(m.ten) || khopTim(n.ten))
                          .map((c) => {
                            const bat = c.khop(duong, sp);
                            return (
                              <li key={c.href}>
                                <Link href={c.href} aria-current={bat ? "page" : undefined} className={`block truncate rounded-lg px-2.5 py-1.5 transition ${bat ? "font-medium text-brand-chu" : "text-ink-2 hover:bg-soft hover:text-ink"}`}>
                                  {c.ten}
                                </Link>
                              </li>
                            );
                          })}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {nhom.length ? null : <p className="px-3 py-2 text-ink-3">Không có mục nào khớp.</p>}
      </nav>
    </>
  );
}
