"use client";

import Link from "@/components/common/Link";
import { useState } from "react";
import { doiTrangThaiBai, ghimBai, type ViecBai } from "@/features/posts/actions";
import { TT_BAI } from "@/lib/trang-thai";
import type { TrangThaiBai } from "@/lib/kieu";
import { anhXem } from "@/lib/duong-anh";
import { HopXacNhan } from "@/components/common/HopThoai";
import { MenuThaoTac, type MucThaoTac } from "@/components/common/MenuThaoTac";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { useHanhDong } from "@/components/common/ThongBao";
import { COT_PHU, DONG, TD, TH, TheBang } from "@/components/layout/Bang";
import { BieuTuong, type TenBieuTuong } from "@/components/layout/bieu-tuong";

export interface DongBai {
  id: string;
  slug: string;
  tieuDe: string;
  chuDe: string;
  tacGia: string;
  trangThai: TrangThaiBai;
  ngay: string;
  noiBat: boolean;
  anh: string;
  khongIndex: boolean;
}

const NUT = "inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-the px-3 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

/** Các việc đổi trạng thái bài: dùng cho cả menu từng dòng lẫn thanh chọn nhiều bài. */
const VIEC: { viec: ViecBai; ten: string; icon: TenBieuTuong; hop: TrangThaiBai[]; cls: string; hau: string; nguy?: boolean }[] = [
  { viec: "dang", ten: "Xuất bản", icon: "tich", hop: ["nhap", "an"], cls: "text-ok hover:bg-ok-nhat", hau: "hiện trên website ngay." },
  { viec: "an", ten: "Ẩn khỏi website", icon: "eyeOff", hop: ["da-dang"], cls: "text-ink hover:bg-soft", hau: "gỡ khỏi website ngay và bỏ ghim Nổi bật. Nội dung giữ nguyên, xuất bản lại được." },
  { viec: "xoa", ten: "Xoá", icon: "trash", hop: ["nhap", "da-dang", "an"], cls: "text-loi hover:bg-loi-nhat", hau: "gỡ khỏi website và chuyển sang mục Đã xoá. Vẫn khôi phục được.", nguy: true },
  { viec: "khoi-phuc", ten: "Khôi phục", icon: "hoan-tac", hop: ["da-xoa"], cls: "text-brand-chu hover:bg-brand-nhat", hau: "về trạng thái Bản nháp, chưa hiện trên website." },
];

const COT = ["Bài viết", "Chuyên mục", "Tác giả", "Ngày đăng", "Trạng thái", "Nổi bật", "Thao tác"];
/** Bề rộng tối thiểu từng cột: bảng trống hay ít bài thì cột vẫn đứng yên, cột đầu lấy phần còn lại. */
const RONG = ["w-full", "min-w-40", "min-w-32", "min-w-28", "min-w-32", "min-w-20", "min-w-24"];
const O_TICH = "h-4 w-4 accent-brand";

/**
 * Bảng bài viết: mỗi dòng có menu ba chấm (sửa, xem, xuất bản, ẩn, xoá); tích nhiều bài thì thanh làm hàng loạt nổi đè lên hàng đầu cột (cuộn thì dính dưới đầu trang), bảng không bị đẩy xuống.
 * `chan`: chân thẻ (tổng, phân trang) do trang dựng.
 */
export function BangBaiViet({ ds, tab, urlWeb, boLoc, chan }: { ds: DongBai[]; tab: string; urlWeb: string; /** Đang lọc: đường dẫn bỏ lọc, hiện nút ở bảng trống. */ boLoc?: string; chan?: React.ReactNode }) {
  const [chon, datChon] = useState<Set<string>>(new Set());
  const [hoi, datHoi] = useState<{ viec: ViecBai; bai: DongBai[] } | null>(null);
  const { dang, chay } = useHanhDong({ loiNoi: true });
  const dsChon = ds.filter((b) => chon.has(b.id));
  const het = ds.length > 0 && dsChon.length === ds.length;
  const bat = (id: string) => {
    const s = new Set(chon);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    datChon(s);
  };
  const v = VIEC.find((x) => x.viec === hoi?.viec);

  const dau = dsChon.length ? (
    <div role="region" aria-label="Thao tác với bài đã chọn" className="cuon-manh absolute top-0 right-0 left-10 flex h-10.5 items-center gap-2 overflow-x-auto overflow-y-hidden rounded-tr-xl border-b border-brand-vien bg-the px-3 *:shrink-0">
      <span className="mr-1 text-sm font-semibold text-brand-chu">Đã chọn {dsChon.length} bài</span>
      {VIEC.map((x) => {
        const hop = dsChon.filter((b) => x.hop.includes(b.trangThai));
        return hop.length ? (
          <button key={x.viec} type="button" className={`${NUT} ${x.cls}`} onClick={() => datHoi({ viec: x.viec, bai: hop })}>
            {x.ten}
            {hop.length < dsChon.length ? <span className="tabular-nums">({hop.length})</span> : null}
          </button>
        ) : null;
      })}
      <button type="button" className="ml-auto text-xs font-medium text-brand-chu hover:underline" onClick={() => datChon(new Set())}>
        Bỏ chọn
      </button>
    </div>
  ) : null;

  const thaoTac = (b: DongBai): MucThaoTac[] => [
    { ten: b.trangThai === "da-xoa" ? "Xem nội dung" : "Sửa bài", icon: "pen", href: `/bai-viet/${b.id}` },
    ...(b.trangThai === "da-dang" ? [{ ten: "Xem trên website", icon: "mo-ngoai", ngoai: `${urlWeb}/tin-tuc/${b.slug}` } satisfies MucThaoTac] : []),
    ...VIEC.filter((x) => x.hop.includes(b.trangThai)).map((x): MucThaoTac => ({ ten: x.ten, icon: x.icon, nguy: x.nguy, lam: () => datHoi({ viec: x.viec, bai: [b] }) })),
  ];

  return (
    <div className="relative">
      <div className="sticky top-16 z-10 h-0">{dau}</div>
      <TheBang chan={chan}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="w-10 py-3 pl-4">
              <input type="checkbox" className={O_TICH} checked={het} disabled={!ds.length} onChange={() => datChon(het ? new Set() : new Set(ds.map((b) => b.id)))} aria-label={`Chọn tất cả ${ds.length} bài`} />
            </th>
            {COT.map((c, i) => (
              <th key={c} scope="col" className={`${TH} ${RONG[i]} ${i === 5 ? "text-center" : i === 6 ? "text-right" : ""} ${i > 0 && i < 6 ? COT_PHU : ""}`}>
                <span className="block">{c}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ds.map((b) => (
            <tr key={b.id} className={`${DONG} ${chon.has(b.id) ? "bg-brand-nhat/60 hover:bg-brand-nhat/60" : ""}`}>
              <td className="py-2.5 pl-4">
                <input type="checkbox" className={O_TICH} checked={chon.has(b.id)} onChange={() => bat(b.id)} aria-label={`Chọn bài ${b.tieuDe}`} />
              </td>
              <td className={`${TD} w-full py-2.5`}>
                <Link href={`/bai-viet/${b.id}`} className="group flex items-center gap-3" title={b.tieuDe}>
                  {b.anh ? (
                    <img src={anhXem(b.anh)} alt="" className="h-10 w-16 shrink-0 rounded-md bg-soft object-cover" />
                  ) : (
                    <span className="grid h-10 w-16 shrink-0 place-items-center rounded-md bg-soft text-ink-3">
                      <BieuTuong ten="anh" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-medium text-ink group-hover:text-brand-chu">{b.tieuDe}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-3 sm:hidden">
                      <NhanTrangThai nhan={TT_BAI[b.trangThai]} />
                      {b.ngay ? <span className="tabular-nums">{b.ngay}</span> : null}
                    </span>
                    {b.khongIndex ? (
                      <span className="mt-1 inline-block rounded bg-warn-nhat px-1.5 text-[0.6875rem] font-medium text-warn" title="Google không đưa bài này vào kết quả tìm">
                        Ẩn khỏi Google
                      </span>
                    ) : null}
                  </span>
                </Link>
              </td>
              <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2`}>{b.chuDe}</td>
              <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2`}>{b.tacGia}</td>
              <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2 tabular-nums`}>{b.ngay || <span className="text-ink-3">Chưa đăng</span>}</td>
              <td className={`${TD} ${COT_PHU} whitespace-nowrap`}>
                <NhanTrangThai nhan={TT_BAI[b.trangThai]} />
              </td>
              <td className={`${TD} ${COT_PHU} py-2.5 text-center`}>
                {b.trangThai === "da-dang" ? (
                  <button
                    type="button"
                    disabled={dang}
                    onClick={() => chay(() => ghimBai(b.id))}
                    aria-pressed={b.noiBat}
                    aria-label={b.noiBat ? "Bỏ ghim Nổi bật" : "Ghim Nổi bật"}
                    title={`${b.noiBat ? "Bỏ ghim" : "Ghim"} Nổi bật (web đổi ngay)`}
                    className={`inline-grid h-8 w-8 place-items-center rounded-lg transition hover:bg-warn-nhat ${b.noiBat ? "text-warn [&_svg]:fill-current" : "text-ink-3"}`}
                  >
                    <BieuTuong ten="star" />
                  </button>
                ) : null}
              </td>
              <td className={`${TD} py-2.5 text-right`}>
                <MenuThaoTac nhan={`Thao tác với bài ${b.tieuDe}`} muc={thaoTac(b)} />
              </td>
            </tr>
          ))}
          {!ds.length ? (
            <tr>
              <td colSpan={COT.length + 1} className="px-4 py-14 text-center text-sm text-ink-3">
                {tab === "da-xoa" ? "Chưa có bài nào bị xoá. Bài bị xoá nằm ở đây và khôi phục được." : boLoc ? "Không có bài nào khớp bộ lọc." : "Chưa có bài viết nào ở mục này."}
                {boLoc ? (
                  <span className="mt-3 block">
                    <Link href={boLoc} className={`${NUT} text-ink hover:bg-soft`}>
                      Bỏ lọc
                    </Link>
                  </span>
                ) : null}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
      {hoi && v ? (
        <HopXacNhan
          tieuDe={hoi.bai.length > 1 ? `${v.ten} ${hoi.bai.length} bài?` : `${v.ten} bài này?`}
          nut={v.ten}
          nguy={v.nguy}
          lam={() => doiTrangThaiBai(hoi.bai.map((b) => b.id), hoi.viec)}
          dong={() => datHoi(null)}
          sau={() => datChon(new Set())}
        >
          {hoi.bai.length === 1 ? <p className="font-semibold text-ink">{hoi.bai[0]?.tieuDe}</p> : null}
          <p>Bài {v.hau}</p>
        </HopXacNhan>
      ) : null}
      </TheBang>
    </div>
  );
}
