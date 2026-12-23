"use client";

import Link from "@/components/common/Link";
import { useState } from "react";
import { HopThoai } from "@/components/common/HopThoai";
import { BieuTuong, type TenBieuTuong } from "@/components/layout/bieu-tuong";
import type { ChoDungAnh } from "@/lib/kieu";

type Loai = "xem" | "sua";
const VIEC: Record<Loai, { nut: string; hop: string; icon: TenBieuTuong }> = {
  xem: { nut: "Xem trên web", hop: "Xem ảnh ở trang nào?", icon: "mo-ngoai" },
  sua: { nut: "Tới chỗ sửa", hop: "Sửa ảnh ở chỗ nào?", icon: "pen" },
};
const NUT = "flex h-8 w-full items-center justify-center gap-1.5 rounded-md border px-2 text-xs font-medium whitespace-nowrap transition";
const NUT_BAT = `${NUT} border-brand-vien bg-brand-nhat text-brand-chu hover:border-brand`;

/**
 * Link tới một chỗ dùng ảnh. Đường dẫn không có tên miền: web khách và quản trị mở chung một host.
 * Trang web là thẻ <a> thường (tab mới); màn sửa dùng <Link> để tự thêm "/quan-tri".
 */
function LinkCho({ loai, duong, className, nhan, children }: { loai: Loai; duong: string; className: string; nhan?: string; children: React.ReactNode }) {
  return loai === "xem" ? (
    <a href={duong} target="_blank" rel="noreferrer" className={className} aria-label={nhan}>
      {children}
    </a>
  ) : (
    <Link href={duong} className={className} aria-label={nhan}>
      {children}
    </Link>
  );
}

/** Một nút: có đúng một chỗ thì chuyển thẳng, nhiều chỗ thì hiện danh sách để chọn, không có chỗ nào thì mờ đi. */
function NutCho({ loai, ten, dung }: { loai: Loai; ten: string; dung: ChoDungAnh[] }) {
  const [mo, datMo] = useState(false);
  const v = VIEC[loai];
  const cho = dung.flatMap((d) => (d[loai] ? [{ ten: d.ten, duong: d[loai] }] : []));
  const mot = cho[0];
  const icon = <BieuTuong ten={v.icon} className="h-3.5 w-3.5 shrink-0" />;
  if (!mot)
    return (
      <span className={`${NUT} border-line text-ink-3`} title={loai === "sua" ? "Ảnh nằm trong code của web, chưa đổi được ở quản trị" : "Chưa hiện trên web"}>
        {loai === "sua" ? "Ảnh trong code" : "Chưa lên web"}
      </span>
    );
  if (cho.length === 1)
    return (
      <LinkCho loai={loai} duong={mot.duong} className={NUT_BAT} nhan={`${v.nut}: ${mot.ten}`}>
        {icon}
        {v.nut}
      </LinkCho>
    );
  return (
    <>
      <button type="button" aria-haspopup="dialog" className={NUT_BAT} onClick={() => datMo(true)} aria-label={`${v.nut}, ${cho.length} chỗ dùng ảnh ${ten}`}>
        {icon}
        {v.nut} ({cho.length})
      </button>
      {mo ? (
        <HopThoai tieuDe={v.hop} mo={<span className="break-all">{ten}</span>} dong={() => datMo(false)} rong="max-w-lg">
          <ul>
            {cho.map((c) => (
              <li key={`${c.ten}|${c.duong}`}>
                <LinkCho loai={loai} duong={c.duong} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-soft">
                  <span className="min-w-0 flex-1">
                    <span className="block text-ink">{c.ten}</span>
                    <span className="block truncate font-mono text-xs text-ink-3">{c.duong}</span>
                  </span>
                  <BieuTuong ten={v.icon} className="h-4 w-4 shrink-0 text-brand-chu" />
                </LinkCho>
              </li>
            ))}
          </ul>
        </HopThoai>
      ) : null}
    </>
  );
}

/** Ảnh đang dùng ở đâu, kèm hai nút chuyển tới trang trên web và tới màn sửa. */
export function ChoDung({ ten, dung }: { ten: string; dung: ChoDungAnh[] }) {
  const mot = dung[0];
  if (!mot) return <p className="text-ink-3">Chưa dùng ở đâu</p>;
  const chu = dung.length > 1 ? `Đang dùng ở ${dung.length} chỗ` : mot.ten;
  return (
    <div className="w-full min-w-0 space-y-1.5">
      <p className="truncate text-ink-2" title={dung.map((d) => d.ten).join("\n")}>
        {chu}
      </p>
      <NutCho loai="sua" ten={ten} dung={dung} />
      <NutCho loai="xem" ten={ten} dung={dung} />
    </div>
  );
}
