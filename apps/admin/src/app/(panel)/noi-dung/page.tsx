import { redirect } from "next/navigation";
import { TheBang, TieuDeThe } from "@/components/layout/Bang";
import { BANG_CHU, DauBangChu, DONG_CHU, DongChu, NHOM_CHU, O_CHU } from "@/features/content/components/OChu";
import { dsTrang, timChu } from "@/features/content/queries";
import { oChoClient } from "@/features/content/sang-client";
import { qt } from "@/lib/duong-goc";

export const metadata = { title: "Trang" };
export const dynamic = "force-dynamic";

/** Không có từ khoá: mở trang đầu tiên. Có từ khoá (?q=): tìm chữ trên toàn web, sửa ngay trong bảng kết quả. */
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
    <TheBang dau={<TieuDeThe ten={<>Tìm “{q}”</>} mo={tong ? `Thấy ${tong}${tong >= 80 ? "+" : ""} ô chữ. Sửa ngay trong bảng.` : "Không thấy ô chữ nào. Thử từ khác, bỏ dấu cũng được."} />}>
      {ds.length ? (
        <table className={BANG_CHU}>
          <DauBangChu />
          {ds.map((k) => (
            <tbody key={`${k.trang}|${k.section}`} className={NHOM_CHU}>
              <tr className={`${DONG_CHU} border-y border-line bg-soft/70`}>
                <td colSpan={4} className={`${O_CHU} px-5 py-2.5 text-sm`}>
                  <a href={qt(`/noi-dung/${k.trang}#sec-${k.section}`)} className="text-ink-2 hover:text-brand-chu">
                    {k.tenTrang} <span className="text-ink-3">›</span> <b className="font-semibold text-ink">{k.tenSection}</b>
                  </a>
                </td>
              </tr>
              {k.o.map((o, i) => (
                <DongChu key={`${o._id}:${o.banNhap ?? o.giaTri}`} o={oChoClient(o, o.thuTu + 1)} stt={i + 1} />
              ))}
            </tbody>
          ))}
        </table>
      ) : null}
    </TheBang>
  );
}
