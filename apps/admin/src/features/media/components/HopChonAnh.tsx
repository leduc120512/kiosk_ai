"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { boDau } from "@kiosk-ai/shared/utils";
import { layAnhChon } from "@/features/media/actions";
import { anhXem } from "@/lib/duong-anh";
import { goiAnToan } from "@/lib/goi-an-toan";
import { HopThoai } from "@/components/common/HopThoai";
import { O_NHAP } from "@/components/common/ui";
import { NUT_CONG_CU } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import type { AnhChon } from "./ChonAnh";

const HopTaiAnh = dynamic(() => import("./HopTaiAnh").then((m) => m.HopTaiAnh), { ssr: false });

/**
 * Hộp chọn một ảnh trong thư viện, tìm theo tên hoặc mô tả (gõ không dấu cũng được). Mở là hiện khung ngay; chưa truyền `ds`
 * thì tự lấy danh sách. Chiều cao cố định, lọc còn ít ảnh hộp cũng không co. Tải ảnh mới ngay tại đây, ảnh vừa tải đứng đầu.
 */
export function HopChonAnh({ ds: dsSan, giaTri, chon, dong }: { ds?: AnhChon[]; giaTri: string; chon: (a: AnhChon) => void; dong: () => void }) {
  const [ds, datDs] = useState<AnhChon[] | null>(dsSan ?? null);
  const [loi, datLoi] = useState("");
  const [q, datQ] = useState("");
  const [taiLen, datTaiLen] = useState(false);
  const lay = useCallback(async () => {
    const kq = await goiAnToan(layAnhChon);
    if (!kq.ok) return datLoi(kq.loi);
    datLoi("");
    datDs((cu) => {
      if (!cu) return kq.ds;
      const daCo = new Set(cu.map((a) => a.duong));
      return [...kq.ds.filter((a) => !daCo.has(a.duong)), ...kq.ds.filter((a) => daCo.has(a.duong))];
    });
  }, []);
  const canLay = !dsSan;
  useEffect(() => {
    // Lấy danh sách từ máy chủ khi hộp mở, kết quả về sau một lượt gọi mạng.
    if (canLay) void Promise.resolve().then(lay);
  }, [canLay, lay]);

  const tu = boDau(q.trim());
  const loc = (ds ?? []).filter((a) => !tu || boDau(`${a.duong} ${a.alt}`).includes(tu));
  return (
    <HopThoai tieuDe="Chọn ảnh từ thư viện" dong={dong} rong="max-w-4xl">
      <div className="flex h-[min(36rem,70dvh)] flex-col">
        <div className="mb-3 flex gap-2">
          <input
            type="search"
            data-tieu-diem
            className={O_NHAP}
            placeholder="Tìm tên ảnh, mô tả"
            value={q}
            onChange={(e) => datQ(e.target.value)}
            onKeyDown={(e) => {
              // Trình duyệt dùng Esc lần đầu để xoá chữ trong ô tìm; ở đây Esc là đóng hộp luôn.
              if (e.key !== "Escape") return;
              e.preventDefault();
              dong();
            }}
            aria-label="Tìm ảnh"
          />
          <button type="button" className={`${NUT_CONG_CU} shrink-0`} onClick={() => datTaiLen(true)}>
            <BieuTuong ten="tai-len" className="h-4 w-4" />
            Tải ảnh lên
          </button>
        </div>
        <div className="cuon-manh min-h-0 flex-1 overflow-y-auto">
          {loi ? (
            <p role="alert" className="py-10 text-center text-sm text-loi">
              {loi}{" "}
              <button type="button" className="font-medium underline" onClick={() => void lay()}>
                Thử lại
              </button>
            </p>
          ) : null}
          {!ds && !loi ? (
            <div role="status" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <span className="sr-only">Đang tải ảnh</span>
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className="block aspect-video animate-pulse rounded-lg bg-line motion-reduce:animate-none" />
              ))}
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {loc.map((a) => (
              <button
                key={a.duong}
                type="button"
                title={a.duong}
                aria-pressed={a.duong === giaTri}
                onClick={() => {
                  chon(a);
                  dong();
                }}
                className={`overflow-hidden rounded-lg border-2 text-left ${a.duong === giaTri ? "border-brand" : "border-transparent hover:border-brand-vien"}`}
              >
                <img src={anhXem(a.duong)} alt={a.alt} loading="lazy" className="nen-caro aspect-video w-full object-cover" />
                <span className="block truncate px-1.5 py-1 text-xs text-ink-2">{a.ten}</span>
              </button>
            ))}
          </div>
          {ds && !loc.length ? <p className="py-10 text-center text-sm text-ink-3">{ds.length ? "Không có ảnh khớp từ khoá." : "Thư viện chưa có ảnh."}</p> : null}
        </div>
      </div>
      {taiLen ? <HopTaiAnh dsThuMuc={[...new Set((ds ?? []).map((a) => a.thuMuc))]} dong={() => datTaiLen(false)} xong={() => void lay()} /> : null}
    </HopThoai>
  );
}
