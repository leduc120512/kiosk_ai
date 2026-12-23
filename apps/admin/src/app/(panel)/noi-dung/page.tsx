import { redirect } from "next/navigation";
import { TheBang, TieuDeThe } from "@/components/layout/Bang";
import { DongChu } from "@/features/content/components/OChu";
import { dsTrang, timChu } from "@/features/content/queries";
import { nhanKhongTrung, oChoClient } from "@/features/content/sang-client";
import { qt } from "@/lib/duong-goc";

export const metadata = { title: "Trang" };
export const dynamic = "force-dynamic";

/** Không có từ khoá: mở trang đầu tiên. Có từ khoá (?q=): tìm chữ trên toàn web, sửa ngay trong kết quả. */
export default async function NoiDung({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  if (!q) {
    const ds = await dsTrang();
    const dau = ds.find((t) => t.id === "trang-chu") ?? ds[0];
    if (dau) redirect(`/noi-dung/${dau.id}`);
    return <TheBang><p className="px-5 py-14 text-center text-sm text-ink-3">Chưa có dữ liệu. Vào Bảng tin để nạp.</p></TheBang>;
  }
  const { ds, tong } = await timChu(q);
  return (
    <TheBang dau={<TieuDeThe ten={<>Tìm “{q}”</>} mo={tong ? `Thấy ${tong}${tong >= 80 ? "+" : ""} ô chữ. Sửa ngay tại đây.` : "Không thấy ô chữ nào. Thử từ khác, bỏ dấu cũng được."} />}>
      {ds.map((k) => (
        <section key={`${k.trang}|${k.section}`} className="pb-3">
          <h3 className="mb-1 border-y border-line bg-soft px-5 py-2.5 text-sm font-normal">
            <a href={qt(`/noi-dung/${k.trang}#sec-${k.section}`)} className="text-ink-2 hover:text-brand-chu">
              {k.tenTrang} <span className="text-ink-3">›</span> <b className="font-semibold text-ink">{k.tenSection}</b>
            </a>
          </h3>
          {nhanKhongTrung(k.o.map((o) => oChoClient(o, o.thuTu + 1))).map((o) => (
            <DongChu key={o.id} o={o} tim={q} />
          ))}
        </section>
      ))}
    </TheBang>
  );
}
