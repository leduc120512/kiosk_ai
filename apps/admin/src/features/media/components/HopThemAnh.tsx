"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { layBaiThemAnh, layTrangThemAnh, type NoiThemAnh } from "@/features/media/actions";
import { HopThoai } from "@/components/common/HopThoai";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { O_NHAP } from "@/components/common/ui";
import { goiAnToan } from "@/lib/goi-an-toan";

type Muc = "bai" | "giai-phap" | "chinh-sach";
const TEN_MUC: Record<Muc, string> = { bai: "Bài viết", "giai-phap": "Giải pháp", "chinh-sach": "Chính sách" };
const DONG = "flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink transition hover:bg-soft";

/** Chọn nơi đưa ảnh vào: chuyển sang màn sửa của nơi đó với ảnh đặt sẵn, người dùng xem lại rồi mới lưu. */
export function HopThemAnh({ duong, ten, dong }: { duong: string; ten: string; dong: () => void }) {
  const [muc, datMuc] = useState<Muc>("bai");
  const [q, datQ] = useState("");
  const [bai, datBai] = useState<{ ds: NoiThemAnh[]; tong: number } | null>(null);
  const [trang, datTrang] = useState<{ giaiPhap: NoiThemAnh[]; chinhSach: NoiThemAnh[] } | null>(null);
  const [loi, datLoi] = useState("");
  const them = (href: string) => `${href}?anh=${encodeURIComponent(duong)}`;

  // Gõ ngừng một nhịp mới tìm; kết quả của lần gõ cũ về muộn thì bỏ.
  useEffect(() => {
    let bo = false;
    const hen = setTimeout(
      async () => {
        const kq = await goiAnToan(() => layBaiThemAnh(q));
        if (bo) return;
        datLoi(kq.ok ? "" : kq.loi);
        if (kq.ok) datBai({ ds: kq.ds, tong: kq.tong });
      },
      q ? 300 : 0,
    );
    return () => {
      bo = true;
      clearTimeout(hen);
    };
  }, [q]);
  const chonMuc = async (m: Muc) => {
    datMuc(m);
    datLoi("");
    if (m === "bai" || trang) return;
    const kq = await goiAnToan(layTrangThemAnh);
    if (kq.ok) datTrang({ giaiPhap: kq.giaiPhap, chinhSach: kq.chinhSach });
    else datLoi(kq.loi);
  };

  const ds = muc === "bai" ? bai?.ds : muc === "giai-phap" ? trang?.giaiPhap : trang?.chinhSach;
  return (
    <HopThoai tieuDe="Thêm ảnh vào đâu?" mo={<span className="break-all">{ten}</span>} dong={dong} rong="max-w-lg">
      <div role="group" aria-label="Loại nội dung" className="mb-3 flex gap-1.5">
        {(Object.keys(TEN_MUC) as Muc[]).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === muc}
            onClick={() => void chonMuc(m)}
            className={`h-8 rounded-lg border px-3 text-xs font-medium transition ${m === muc ? "border-brand-vien bg-brand-nhat text-brand-chu" : "border-line text-ink hover:bg-soft"}`}
          >
            {TEN_MUC[m]}
          </button>
        ))}
      </div>
      {muc === "bai" ? (
        <>
          <Link href={them("/bai-viet/moi")} className={`${DONG} mb-2 font-medium text-brand-chu`}>
            <BieuTuong ten="plus" />
            Viết bài mới với ảnh này
          </Link>
          <input type="search" data-tieu-diem className={O_NHAP} placeholder="Tìm bài viết" aria-label="Tìm bài viết" value={q} onChange={(e) => datQ(e.target.value)} />
        </>
      ) : null}
      <p className="mt-3 mb-1 text-xs text-ink-3">{muc === "bai" ? "Ảnh thành ảnh đại diện của bài." : "Ảnh thành ảnh banner đầu trang."} Chưa lưu gì cho tới khi bạn bấm lưu ở màn sửa.</p>
      {loi ? (
        <p role="alert" className="py-4 text-sm text-loi">
          {loi}
        </p>
      ) : !ds ? (
        <p className="py-6 text-center text-sm text-ink-3">Đang tải...</p>
      ) : ds.length ? (
        <ul>
          {ds.map((d) => (
            <li key={d.href}>
              <Link href={them(d.href)} className={DONG}>
                <span className="min-w-0 flex-1 truncate">{d.ten}</span>
                <BieuTuong ten="phai" className="h-3.5 w-3.5 shrink-0 text-ink-3" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-sm text-ink-3">Không có mục phù hợp.</p>
      )}
      {muc === "bai" && bai && bai.tong > bai.ds.length ? <p className="pt-2 text-xs text-ink-3">Còn bài khác, gõ tiêu đề để tìm.</p> : null}
    </HopThoai>
  );
}
