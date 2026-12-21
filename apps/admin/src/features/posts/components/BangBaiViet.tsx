"use client";

import Link from "next/link";
import { useState } from "react";
import { doiTrangThaiBai, ghimBai, type ViecBai } from "@/features/posts/actions";
import { TT_BAI } from "@/lib/trang-thai";
import type { TrangThaiBai } from "@/lib/kieu";
import { anhXem } from "@/lib/duong-anh";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { DONG, TD, TH, TheBang } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";

export interface DongBai {
  id: string;
  slug: string;
  tieuDe: string;
  chuDe: string;
  tacGia: string;
  trangThai: TrangThaiBai;
  ngay: string;
  luotXem: number;
  noiBat: boolean;
  anh: string;
  khongIndex: boolean;
}

const NUT = "inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-the px-3 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

const BULK: { viec: ViecBai; ten: string; hop: TrangThaiBai[]; cls: string; hoi: string }[] = [
  { viec: "dang", ten: "Đăng bài", hop: ["nhap", "an"], cls: "text-ok hover:bg-ok-nhat", hoi: "Bài sẽ hiện trên website ngay." },
  { viec: "an", ten: "Ẩn bài", hop: ["da-dang"], cls: "text-ink hover:bg-soft", hoi: "Bài gỡ khỏi website ngay, bỏ ghim Nổi bật. Nội dung giữ nguyên, đăng lại được." },
  { viec: "xoa", ten: "Xóa bài", hop: ["nhap", "da-dang", "an"], cls: "text-loi hover:bg-loi-nhat", hoi: "Bài gỡ khỏi website, chuyển sang mục Đã xóa. Vẫn khôi phục được." },
  { viec: "khoi-phuc", ten: "Khôi phục", hop: ["da-xoa"], cls: "text-brand-chu hover:bg-brand-nhat", hoi: "Bài về trạng thái Nháp, chưa hiện trên website." },
];

const COT = ["Bài viết", "Chuyên mục", "Tác giả", "Trạng thái", "Ngày đăng", "Lượt xem", "Nổi bật"];

/**
 * Bảng bài viết trong một thẻ trắng (kiểu ERP): chọn nhiều để đăng, ẩn, xóa, khôi phục; ghim Nổi bật.
 * Khi có bài được chọn, đầu thẻ hiện thanh thao tác hàng loạt. `chan`: chân thẻ (tổng, phân trang) do trang dựng.
 */
export function BangBaiViet({ ds, tab, chan }: { ds: DongBai[]; tab: string; chan?: React.ReactNode }) {
  const [chon, datChon] = useState<Set<string>>(new Set());
  const [hoi, datHoi] = useState<ViecBai | null>(null);
  const { dang, tb, chay } = useHanhDong();
  const dsChon = ds.filter((b) => chon.has(b.id));
  const het = ds.length > 0 && dsChon.length === ds.length;
  const bat = (id: string) => {
    const s = new Set(chon);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    datChon(s);
  };
  const nutHien = BULK.filter((x) => (tab === "da-xoa" ? x.viec === "khoi-phuc" : x.viec !== "khoi-phuc"));
  const dau =
    dsChon.length || tb ? (
      <div role="region" aria-label="Thao tác với bài đã chọn" className="flex w-full flex-wrap items-center gap-2">
        {dsChon.length ? (
          <>
            <span className="mr-1 text-sm font-semibold text-brand-chu">
              {het ? "Đã chọn tất cả " : "Đã chọn "}
              {dsChon.length} bài
            </span>
            {nutHien.map((x) => {
              const n = dsChon.filter((b) => x.hop.includes(b.trangThai)).length;
              return (
                <button key={x.viec} type="button" disabled={!n || dang} aria-pressed={hoi === x.viec} className={`${NUT} ${x.cls}`} onClick={() => datHoi(x.viec)}>
                  {x.ten} <span className="tabular-nums">({n})</span>
                </button>
              );
            })}
            <button type="button" className="ml-auto text-xs font-medium text-brand-chu hover:underline" onClick={() => datChon(new Set())}>
              Bỏ chọn
            </button>
          </>
        ) : null}
        {hoi && dsChon.length ? (
          <div className="flex w-full flex-wrap items-center gap-2 rounded-lg bg-brand-nhat px-3 py-2 text-sm text-ink">
            <span>{BULK.find((x) => x.viec === hoi)?.hoi}</span>
            <button
              type="button"
              disabled={dang}
              className={`${NUT} text-brand-chu`}
              onClick={() =>
                chay(
                  () => doiTrangThaiBai([...chon], hoi),
                  () => {
                    datChon(new Set());
                    datHoi(null);
                  },
                )
              }
            >
              {dang ? "Đang làm..." : "Đồng ý"}
            </button>
            <button type="button" className="text-xs font-medium text-ink-2 hover:underline" onClick={() => datHoi(null)}>
              Thôi
            </button>
          </div>
        ) : null}
        <DongThongBao tb={tb} />
      </div>
    ) : undefined;
  return (
    <TheBang dau={dau} chan={chan}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="w-10 py-3 pl-4">
              <input type="checkbox" className="h-4 w-4 accent-brand" checked={het} disabled={!ds.length} onChange={() => datChon(het ? new Set() : new Set(ds.map((b) => b.id)))} aria-label={`Chọn tất cả ${ds.length} bài`} />
            </th>
            {COT.map((c, i) => (
              <th key={c} scope="col" className={`${TH} ${i === 5 ? "text-right" : i === 6 ? "text-center" : ""}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ds.map((b) => (
            <tr key={b.id} className={`${DONG} ${chon.has(b.id) ? "bg-brand-nhat/60 hover:bg-brand-nhat/60" : ""}`}>
              <td className="py-2.5 pl-4">
                <input type="checkbox" className="h-4 w-4 accent-brand" checked={chon.has(b.id)} onChange={() => bat(b.id)} aria-label={`Chọn bài ${b.tieuDe}`} />
              </td>
              <td className={`${TD} py-2.5`}>
                <div className="flex items-center gap-3">
                  {b.anh ? <img src={anhXem(b.anh)} alt="" className="h-9 w-14 shrink-0 rounded-md bg-soft object-cover" /> : <span className="grid h-9 w-14 shrink-0 place-items-center rounded-md bg-soft text-ink-3"><BieuTuong ten="anh" /></span>}
                  <div className="min-w-0">
                    <Link href={`/bai-viet/${b.id}`} className="block max-w-[22rem] truncate font-medium text-ink hover:text-brand-chu">
                      {b.tieuDe}
                    </Link>
                    <p className="flex max-w-[22rem] items-center gap-2 text-xs text-ink-3">
                      <span className="truncate font-mono">/tin-tuc/{b.slug}</span>
                      {b.khongIndex ? <span className="shrink-0 rounded bg-warn-nhat px-1.5 text-[0.6875rem] font-medium text-warn" title="Không cho Google lập chỉ mục">Ẩn Google</span> : null}
                    </p>
                  </div>
                </div>
              </td>
              <td className={`${TD} whitespace-nowrap text-ink-2`}>{b.chuDe}</td>
              <td className={`${TD} whitespace-nowrap text-ink-2`}>{b.tacGia}</td>
              <td className={TD}>
                <NhanTrangThai nhan={TT_BAI[b.trangThai]} />
              </td>
              <td className={`${TD} whitespace-nowrap text-ink-2 tabular-nums`}>{b.ngay || <span className="text-ink-3">Chưa đăng</span>}</td>
              <td className={`${TD} text-right text-ink-2 tabular-nums`}>{b.luotXem ? b.luotXem.toLocaleString("vi-VN") : "0"}</td>
              <td className={`${TD} py-2.5 text-center`}>
                {b.trangThai === "da-dang" ? (
                  <button
                    type="button"
                    disabled={dang}
                    onClick={() => chay(() => ghimBai(b.id))}
                    aria-pressed={b.noiBat}
                    aria-label={b.noiBat ? "Bỏ ghim Nổi bật" : "Ghim Nổi bật"}
                    title={b.noiBat ? "Bỏ ghim Nổi bật" : "Ghim Nổi bật"}
                    className={`inline-grid h-8 w-8 place-items-center rounded-lg transition hover:bg-warn-nhat ${b.noiBat ? "text-warn" : "text-ink-3"}`}
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill={b.noiBat ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
                    </svg>
                  </button>
                ) : (
                  <span className="text-ink-3">-</span>
                )}
              </td>
            </tr>
          ))}
          {!ds.length ? (
            <tr>
              <td colSpan={COT.length + 1} className="px-4 py-14 text-center text-sm text-ink-3">
                {tab === "da-xoa" ? "Chưa có bài nào bị xóa. Bài bị xóa nằm ở đây và khôi phục được." : "Không có bài viết phù hợp."}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </TheBang>
  );
}
