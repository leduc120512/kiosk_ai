import { AnhChu } from "@/components/common/AnhChu";
import { Bang, ChanBang, DONG, TD, TheBang } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { nhatKyTrang } from "@/features/dashboard/queries";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";
import { ngayGio } from "@/lib/dinh-dang";

export const metadata = { title: "Nhật ký" };
export const dynamic = "force-dynamic";

/** Nhật ký thao tác: một thẻ bảng rộng hết như danh sách Đề xuất của ERP, số đếm ở tiêu đề, phân trang ở chân thẻ. */
export default async function TrangNhatKy({ searchParams }: { searchParams: Promise<{ trang?: string }> }) {
  let kq: Awaited<ReturnType<typeof nhatKyTrang>>;
  try {
    kq = await nhatKyTrang(trangSo((await searchParams).trang));
  } catch (e) {
    return <LoiKetNoi muc="Nhật ký" chiTiet={loiCua(e)} />;
  }
  const log = kq.ds;
  return (
    <>
      <DauTrang muc="Nhật ký" tieuDe="Nhật ký" dem={`${kq.tong} hoạt động`} />
      <ThanTrang>
        <TheBang chan={<ChanBang tong={kq.tong} trang={kq.trang} moiTrang={MOI_TRANG} donVi="hoạt động" href={(t) => (t > 1 ? `/nhat-ky?trang=${t}` : "/nhat-ky")} them={<span className="text-xs text-ink-3">· Ai làm gì, lúc nào</span>} />}>
          <Bang cot={["Lúc", "Người làm", "Việc"]} trong={!log.length ? "Chưa có hoạt động." : undefined}>
            {log.map((l, i) => (
              <tr key={i} className={DONG}>
                <td className={`${TD} w-px whitespace-nowrap text-ink-2 tabular-nums`}>{ngayGio(l.luc)}</td>
                <td className={`${TD} w-px whitespace-nowrap`}>
                  <span className="flex items-center gap-2.5">
                    <AnhChu ten={l.ai} nho />
                    <span className="font-medium text-ink">{l.ai}</span>
                  </span>
                </td>
                <td className={`${TD} text-ink`}>{l.viec}</td>
              </tr>
            ))}
          </Bang>
        </TheBang>
      </ThanTrang>
    </>
  );
}
