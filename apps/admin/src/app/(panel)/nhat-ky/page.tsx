import { laNgayThat } from "@kiosk-ai/shared/schema";
import { laLoaiNhatKy } from "@kiosk-ai/shared/utils";
import { AnhChu } from "@/components/common/AnhChu";
import { Bang, ChanBang, COT_PHU, DONG, TD, TheBang } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { ChiTietNhatKy } from "@/features/dashboard/components/ChiTietNhatKy";
import { LocNhatKy } from "@/features/dashboard/components/LocNhatKy";
import { nguoiNhatKy, nhatKyTrang } from "@/features/dashboard/queries";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";
import { ngayGio, tenNguoiLam } from "@/lib/dinh-dang";

export const metadata = { title: "Nhật ký" };
export const dynamic = "force-dynamic";

/** Nhật ký thao tác: một thẻ bảng rộng hết như danh sách Đề xuất của ERP, số đếm ở tiêu đề, phân trang ở chân thẻ. */
export default async function TrangNhatKy({ searchParams }: { searchParams: Promise<{ trang?: string; nguoi?: string; loai?: string; tu?: string; den?: string }> }) {
  const sp = await searchParams;
  const ngayDung = (v: string | undefined) => (v && laNgayThat(v) ? v : "");
  const loc = { nguoi: (sp.nguoi ?? "").slice(0, 100), loai: laLoaiNhatKy(sp.loai) ? sp.loai : "", tu: ngayDung(sp.tu), den: ngayDung(sp.den) };
  const dangLoc = Object.values(loc).some(Boolean);
  const href = (t: number) => {
    const p = new URLSearchParams([...Object.entries(loc), ["trang", t > 1 ? String(t) : ""]].filter(([, v]) => v) as [string, string][]).toString();
    return p ? `/nhat-ky?${p}` : "/nhat-ky";
  };
  let kq: Awaited<ReturnType<typeof nhatKyTrang>>;
  let dsNguoi: Awaited<ReturnType<typeof nguoiNhatKy>>;
  try {
    [kq, dsNguoi] = await Promise.all([nhatKyTrang(trangSo(sp.trang), loc), nguoiNhatKy()]);
  } catch (e) {
    return <LoiKetNoi muc="Nhật ký" chiTiet={loiCua(e)} />;
  }
  const log = kq.ds;
  return (
    <>
      <DauTrang muc="Nhật ký" tieuDe="Nhật ký" dem={`${kq.tong} hoạt động`} />
      <ThanTrang>
        <LocNhatKy dsNguoi={dsNguoi} loc={loc} />
        <TheBang chan={<ChanBang tong={kq.tong} trang={kq.trang} moiTrang={MOI_TRANG} donVi="hoạt động" href={href} />}>
          <Bang cot={["Thời gian", "Người làm", "Việc"]} anMobile={[0, 1]} trong={!log.length ? (dangLoc ? "Không có hoạt động nào khớp bộ lọc." : "Chưa có hoạt động.") : undefined}>
            {log.map((l) => (
              <tr key={l.id} className={DONG}>
                <td className={`${TD} ${COT_PHU} w-0.25 whitespace-nowrap text-ink-2 tabular-nums`}>{ngayGio(l.luc)}</td>
                <td className={`${TD} ${COT_PHU} w-0.25 whitespace-nowrap`}>
                  <span className="flex items-center gap-2.5">
                    <AnhChu ten={tenNguoiLam(l.ai)} nho />
                    <span className="font-medium text-ink">{tenNguoiLam(l.ai)}</span>
                  </span>
                </td>
                <td className={`${TD} text-ink`}>
                  <span className="block break-words first-letter:uppercase">{l.viec}</span>
                  {l.soChiTiet ? <ChiTietNhatKy id={l.id} so={l.soChiTiet} /> : null}
                  <span className="mt-0.5 block text-xs text-ink-3 sm:hidden">
                    {tenNguoiLam(l.ai)} · <span className="tabular-nums">{ngayGio(l.luc)}</span>
                  </span>
                </td>
              </tr>
            ))}
          </Bang>
        </TheBang>
      </ThanTrang>
    </>
  );
}
