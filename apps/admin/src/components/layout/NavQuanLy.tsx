"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { SoDem } from "@/features/dashboard/queries";
import { boDau } from "@kiosk-ai/shared/utils";
import { BieuTuong, type TenBieuTuong } from "./bieu-tuong";

/*
 * THANH BÊN theo cách WordPress sắp menu quản trị:
 * - Mục chính luôn hiện đủ (icon + tên + số việc chờ), chia cụm bằng khoảng trống: Bảng tin | nội dung | khách | giao diện, cài đặt.
 * - Mục đang mở xổ các mục con dạng chữ ngay bên dưới (như Bài viết › Tất cả bài viết, Viết bài mới).
 * - Mục con trỏ thẳng tới trang hoặc tab có thật; không có mục con nào dẫn tới chỗ chưa làm.
 * Màu, ô icon theo ERP Long Đỗ.
 */

type Dem = { n: number; kieu: "cam" | "tim" | "xam"; tip: string } | null;
type Tone = keyof typeof TONE;

interface MucCon {
  ten: string;
  href: string;
  /** Mục con đang mở khi đường dẫn và tham số khớp. */
  khop: (duong: string, sp: URLSearchParams) => boolean;
  dem?: (s: SoDem) => Dem;
}

interface MucChinh {
  ten: string;
  href: string;
  ic: TenBieuTuong;
  tone: Tone;
  /** Mục chính đang mở khi đường dẫn bắt đầu bằng một trong các gốc này. */
  goc: string[];
  dem?: (s: SoDem) => Dem;
  con?: MucCon[];
}

/** Ô icon màu như cột trái màn Đề xuất của ERP Long Đỗ (map tĩnh để Tailwind quét đủ class). */
const TONE = {
  indigo: "bg-tone-indigo text-tone-indigo-fg",
  sky: "bg-tone-sky text-tone-sky-fg",
  violet: "bg-tone-violet text-tone-violet-fg",
  slate: "bg-tone-slate text-tone-slate-fg",
  teal: "bg-tone-teal text-tone-teal-fg",
  orange: "bg-tone-orange text-tone-orange-fg",
  emerald: "bg-tone-emerald text-tone-emerald-fg",
  rose: "bg-tone-rose text-tone-rose-fg",
  cyan: "bg-tone-cyan text-tone-cyan-fg",
  amber: "bg-tone-amber text-tone-amber-fg",
};

const tab = (sp: URLSearchParams) => sp.get("tab") ?? "";
const cong = (...ds: (Dem | undefined)[]): Dem => {
  const co = ds.filter((d): d is NonNullable<Dem> => !!d && d.kieu !== "xam");
  const n = co.reduce((a, d) => a + d.n, 0);
  return n ? { n, kieu: co.some((d) => d.kieu === "tim") ? "tim" : "cam", tip: "việc chờ xử lý" } : null;
};

const demNoiDung = (s: SoDem): Dem => (s.nhapNoiDung ? { n: s.nhapNoiDung, kieu: "cam", tip: "chỗ sửa chưa xuất bản" } : null);
const demGiaiPhap = (s: SoDem): Dem => (s.nhapGiaiPhap ? { n: s.nhapGiaiPhap, kieu: "cam", tip: "giải pháp có nháp chưa xuất bản" } : null);
const demChinhSach = (s: SoDem): Dem => (s.chinhSachChoChot ? { n: s.chinhSachChoChot, kieu: "xam", tip: "trang còn số liệu chờ chốt" } : null);

/** Các cụm mục chính, theo thứ tự trên thanh bên. */
const CUM: MucChinh[][] = [
  [{ ten: "Bảng tin", href: "/", ic: "tong", tone: "indigo", goc: [] }],
  [
    {
      ten: "Bài viết",
      href: "/bai-viet",
      ic: "bai",
      tone: "teal",
      goc: ["/bai-viet"],
      dem: (s) => (s.baiNhap ? { n: s.baiNhap, kieu: "cam", tip: "bài nháp" } : null),
      con: [
        { ten: "Tất cả bài viết", href: "/bai-viet", khop: (d) => d.startsWith("/bai-viet") && d !== "/bai-viet/moi" },
        { ten: "Viết bài mới", href: "/bai-viet/moi", khop: (d) => d === "/bai-viet/moi" },
      ],
    },
    { ten: "Media", href: "/thu-vien", ic: "anh", tone: "rose", goc: ["/thu-vien"], dem: (s) => ({ n: s.soAnh, kieu: "xam", tip: "ảnh" }) },
    {
      ten: "Trang",
      href: "/noi-dung",
      ic: "trang",
      tone: "sky",
      goc: ["/noi-dung", "/giai-phap", "/chinh-sach"],
      dem: (s) => cong(demNoiDung(s), demGiaiPhap(s)),
      con: [
        { ten: "Trang web", href: "/noi-dung", khop: (d) => d.startsWith("/noi-dung"), dem: demNoiDung },
        { ten: "Giải pháp", href: "/giai-phap", khop: (d) => d.startsWith("/giai-phap"), dem: demGiaiPhap },
        { ten: "Chính sách", href: "/chinh-sach", khop: (d) => d.startsWith("/chinh-sach"), dem: demChinhSach },
      ],
    },
  ],
  [
    {
      ten: "Liên hệ",
      href: "/lien-he",
      ic: "khach",
      tone: "emerald",
      goc: ["/lien-he"],
      dem: (s) => (s.yeuCauMoi ? { n: s.yeuCauMoi, kieu: "tim", tip: "yêu cầu mới chưa xử lý" } : null),
      con: [
        { ten: "Yêu cầu tư vấn", href: "/lien-he", khop: (d, sp) => d.startsWith("/lien-he") && tab(sp) !== "nhan-tin" },
        { ten: "Đăng ký nhận tin", href: "/lien-he?tab=nhan-tin", khop: (d, sp) => d === "/lien-he" && tab(sp) === "nhan-tin" },
      ],
    },
    {
      ten: "Tuyển dụng",
      href: "/tuyen-dung",
      ic: "tuyen",
      tone: "orange",
      goc: ["/tuyen-dung"],
      dem: (s) => (s.hoSoMoi ? { n: s.hoSoMoi, kieu: "tim", tip: "hồ sơ mới chưa xem" } : null),
      con: [
        {
          ten: "Vị trí tuyển dụng",
          href: "/tuyen-dung",
          khop: (d, sp) => (d === "/tuyen-dung" && !["ho-so", "lich"].includes(tab(sp))) || (d.startsWith("/tuyen-dung/") && !d.startsWith("/tuyen-dung/ho-so") && d !== "/tuyen-dung/moi"),
        },
        { ten: "Hồ sơ ứng tuyển", href: "/tuyen-dung?tab=ho-so", khop: (d, sp) => (d === "/tuyen-dung" && tab(sp) === "ho-so") || d.startsWith("/tuyen-dung/ho-so") },
        { ten: "Lịch phỏng vấn", href: "/tuyen-dung?tab=lich", khop: (d, sp) => d === "/tuyen-dung" && tab(sp) === "lich" },
        { ten: "Thêm vị trí", href: "/tuyen-dung/moi", khop: (d) => d === "/tuyen-dung/moi" },
      ],
    },
  ],
  [
    { ten: "Menu & Footer", href: "/menu", ic: "menu", tone: "cyan", goc: ["/menu"] },
    {
      ten: "Cài đặt",
      href: "/thong-tin",
      ic: "cai",
      tone: "amber",
      goc: ["/thong-tin", "/tai-khoan", "/nhat-ky"],
      con: [
        { ten: "Thông tin & SEO", href: "/thong-tin", khop: (d) => d.startsWith("/thong-tin") },
        { ten: "Tài khoản", href: "/tai-khoan", khop: (d) => d.startsWith("/tai-khoan") },
        { ten: "Nhật ký", href: "/nhat-ky", khop: (d) => d.startsWith("/nhat-ky") },
      ],
    },
  ],
];

const MAU_DEM = { cam: "rounded-full bg-tone-orange-fg px-1.5 text-tren-brand", tim: "rounded-full bg-brand px-1.5 text-tren-brand", xam: "text-ink-3" };

function NhanDem({ d }: { d: Dem }) {
  if (!d) return null;
  return (
    <span title={`${d.n} ${d.tip}`} className={`grid h-5 min-w-5 shrink-0 place-items-center text-[0.6875rem] font-semibold tabular-nums ${MAU_DEM[d.kieu]}`}>
      {d.n}
    </span>
  );
}

/** Thanh bên của module Quản lý website. ngang = dải cuộn ngang trên điện thoại (chỉ mục chính). */
export function NavQuanLy({ so, ngang = false }: { so: SoDem | null; ngang?: boolean }) {
  const duong = usePathname();
  const sp = useSearchParams();
  const [tim, datTim] = useState("");
  const q = boDau(tim.trim());
  const dangO = (m: MucChinh) => (m.goc.length ? m.goc.some((g) => duong.startsWith(g)) : duong === "/");

  if (ngang)
    return (
      <nav aria-label="Mục quản lý website" className="cuon-manh flex gap-1 overflow-x-auto px-3 py-2">
        {CUM.flat().map((m) => (
          <Link key={m.href} href={m.href} aria-current={dangO(m) ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm whitespace-nowrap ${dangO(m) ? "bg-brand-nhat font-medium text-brand-chu" : "text-ink-2"}`}>
            {m.ten}
          </Link>
        ))}
      </nav>
    );

  return (
    <>
      <div className="px-4 pb-2">
        <label className="relative block">
          <span className="sr-only">Tìm trong mục</span>
          <BieuTuong ten="tim" className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input value={tim} onChange={(e) => datTim(e.target.value)} placeholder="Tìm trong mục" className="h-9 w-full rounded-full border border-line bg-the pr-3 pl-10 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none" />
        </label>
      </div>
      <nav aria-label="Mục quản lý website" className="cuon-manh flex-1 overflow-y-auto px-4 pb-4 text-sm">
        {CUM.map((cum, ci) => {
          const ds = cum.filter((m) => !q || boDau(m.ten).includes(q) || m.con?.some((c) => boDau(c.ten).includes(q)));
          if (!ds.length) return null;
          return (
            <ul key={ci} className={`space-y-0.5 ${ci ? "mt-2 border-t border-line-nhat pt-2" : ""}`}>
              {ds.map((m) => {
                const mo = dangO(m);
                const hienCon = m.con && (mo || !!q);
                const d = so && m.dem ? m.dem(so) : null;
                return (
                  <li key={m.href}>
                    <Link
                      href={m.href}
                      aria-current={mo && !m.con ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 transition ${mo ? "bg-brand-nhat font-semibold text-brand-chu" : "text-ink hover:bg-soft"}`}
                    >
                      <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${TONE[m.tone]}`}>
                        <BieuTuong ten={m.ic} className="h-[1.125rem] w-[1.125rem]" />
                      </span>
                      <span className="flex-1 truncate">{m.ten}</span>
                      {/* Mục đang mở thì số nằm ở từng mục con, mục chính khỏi lặp lại. */}
                      {!hienCon ? <NhanDem d={d} /> : null}
                    </Link>
                    {hienCon ? (
                      <ul className="mt-1 mb-1.5 ml-[1.625rem] space-y-0.5 border-l border-line pl-3">
                        {m.con
                          ?.filter((c) => !q || boDau(c.ten).includes(q) || boDau(m.ten).includes(q))
                          .map((c) => {
                            const bat = c.khop(duong, sp);
                            return (
                              <li key={c.href}>
                                <Link
                                  href={c.href}
                                  aria-current={bat ? "page" : undefined}
                                  className={`relative flex items-center gap-2 rounded-lg px-2.5 py-1.5 transition ${bat ? "font-semibold text-ink before:absolute before:top-1.5 before:bottom-1.5 before:-left-[0.8125rem] before:w-0.5 before:rounded-full before:bg-brand" : "text-ink-2 hover:bg-soft hover:text-ink"}`}
                                >
                                  <span className="flex-1 truncate">{c.ten}</span>
                                  {so && c.dem ? <NhanDem d={c.dem(so)} /> : null}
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
          );
        })}
      </nav>
    </>
  );
}
