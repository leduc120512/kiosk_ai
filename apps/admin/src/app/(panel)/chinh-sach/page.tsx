import Link from "@/components/common/Link";
import { demChoChot } from "@kiosk-ai/shared/utils";
import { Bang, ChanBang, COT_PHU, DONG, TD, TheBang, TieuDeThe } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { NHAN_VANG, NHAN_XANH } from "@/components/common/ui";
import { dsChinhSach } from "@/features/records/queries";
import { SoiChu } from "@/components/common/SoiChu";

export const metadata = { title: "Chính sách" };
export const dynamic = "force-dynamic";

export default async function TrangChinhSach() {
  let ds: Awaited<ReturnType<typeof dsChinhSach>>;
  try {
    ds = await dsChinhSach();
  } catch (e) {
    return <LoiKetNoi muc="Chính sách" chiTiet={loiCua(e)} />;
  }
  const soChoChot = ds.filter((c) => demChoChot(c.banNhap ?? c.giaTri) > 0).length;
  return (
    <>
      <DauTrang muc="Chính sách" tieuDe="Chính sách" dem={`${ds.length} trang ở chân trang`} />
      <ThanTrang>
        {soChoChot ? (
          <p className="mb-4 flex items-start gap-2 rounded-lg border border-warn-vien/40 bg-warn-nhat px-3 py-2 text-sm text-warn sm:items-center">
            <BieuTuong ten="warn" className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <span>
              <b className="font-semibold">{soChoChot} trang</b> còn số liệu tạm chờ chốt (chữ trong [[ ]], web tô vàng) nên Google chưa đưa vào kết quả tìm. Chốt xong thì bỏ cặp ngoặc rồi xuất bản.
            </span>
          </p>
        ) : null}
        <TheBang
          dau={<TieuDeThe ten="Trang chính sách" mo="Bấm một dòng để sửa. Mỗi lần xuất bản tăng một phiên bản, khách gửi form được lưu kèm số phiên bản lúc đó." />}
          chan={<ChanBang tong={ds.length} trang={1} moiTrang={Math.max(1, ds.length)} donVi="trang" href={() => "/chinh-sach"} />}
        >
          <Bang cot={["Trang", "Áp dụng từ", "Số liệu", "Phiên bản", "Trạng thái"]} anMobile={[1, 3, 4]} trong={!ds.length ? "Chưa có dữ liệu. Vào Bảng tin để nạp." : undefined}>
            {ds.map((bg) => {
              const c = bg.banNhap ?? bg.giaTri;
              const n = demChoChot(c);
              return (
                <tr key={bg._id} className={`relative ${DONG}`}>
                  <td className={TD}>
                    <Link href={`/chinh-sach/${bg._id}`} className="font-medium text-ink after:absolute after:inset-0 hover:text-brand-chu">
                      {c.ten}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-3">{c.muc.length} mục</p>
                    {bg.banNhap ? <span className={`${NHAN_VANG} mt-1 inline-block sm:hidden`}>Chưa xuất bản</span> : null}
                  </td>
                  <td className={`${TD} ${COT_PHU} text-ink-2`}>
                    <SoiChu chu={c.apDungTu} />
                  </td>
                  <td className={`${TD} whitespace-nowrap`}>{n ? <span className={NHAN_VANG}>{n} chỗ chờ chốt</span> : <span className={NHAN_XANH}>Đã chốt</span>}</td>
                  <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2 tabular-nums`}>Bản {bg.phienBan}</td>
                  <td className={`${TD} ${COT_PHU} whitespace-nowrap`}>{bg.banNhap ? <span className={NHAN_VANG}>Chưa xuất bản</span> : <span className={NHAN_XANH}>Đã xuất bản</span>}</td>
                </tr>
              );
            })}
          </Bang>
        </TheBang>
      </ThanTrang>
    </>
  );
}
