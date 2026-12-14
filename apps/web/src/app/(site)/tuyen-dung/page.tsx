import Link from "next/link";
import { dinhDangNgay } from "@kiosk-web/shared/utils";
import { Khoi } from "@/components/ui/Khoi";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { cn } from "@/lib/cn";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/**
 * SSR: dựng mới mỗi lần có người vào, vì danh sách lọc theo ?diaDiem= và
 * (khi có backend) vị trí đóng, mở theo ngày phải luôn đúng.
 */
export const dynamic = "force-dynamic";

export const metadata = taoMetadata({
  tieuDe: "Tuyển dụng",
  moTa: "Các vị trí đang tuyển tại Kiosk AI: lập trình, AI, kinh doanh. Ứng tuyển để cùng làm AI cho công việc thật của doanh nghiệp.",
  duongDan: "/tuyen-dung",
});

interface ThamSoTrang {
  searchParams: Promise<{ diaDiem?: string }>;
}

const HINH_THUC = { "toan-thoi-gian": "Toàn thời gian", "ban-thoi-gian": "Bán thời gian", "thuc-tap": "Thực tập" } as const;

export default async function TuyenDung({ searchParams }: ThamSoTrang) {
  const { diaDiem } = await searchParams;
  const [tatCa, ds] = await Promise.all([duLieu.layViTriTuyenDung(), duLieu.layViTriTuyenDung(diaDiem)]);
  const dsDiaDiem = [...new Set(tatCa.map((v) => v.diaDiem))];

  return (
    <Khoi>
      <TieuDeTrang>Tuyển dụng</TieuDeTrang>
      <nav aria-label="Lọc theo địa điểm" className="dai-vuot mt-8">
        {[undefined, ...dsDiaDiem].map((dd) => (
          <Link
            key={dd ?? "tat-ca"}
            href={dd ? `/tuyen-dung?diaDiem=${encodeURIComponent(dd)}` : "/tuyen-dung"}
            className={cn(
              "rounded-full border px-4 py-2 text-sm",
              dd === diaDiem ? "border-brand bg-brand-nhat text-brand" : "border-line text-txt",
            )}
          >
            {dd ?? "Tất cả"}
          </Link>
        ))}
      </nav>
      <ul className="mt-6 grid gap-4">
        {ds.map((v) => (
          <li key={v.id} className="grid gap-1.5 rounded-2xl border border-line p-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <h2 className="text-lg">{v.ten}</h2>
              <p className="text-sm text-mute">
                {v.phongBan} · {v.diaDiem} · {HINH_THUC[v.hinhThuc]}
              </p>
            </div>
            <p className="text-sm text-txt">Hạn nộp: {dinhDangNgay(v.hanNop)}</p>
          </li>
        ))}
        {ds.length === 0 ? <li className="text-mute">Chưa có vị trí ở địa điểm này.</li> : null}
      </ul>
    </Khoi>
  );
}
