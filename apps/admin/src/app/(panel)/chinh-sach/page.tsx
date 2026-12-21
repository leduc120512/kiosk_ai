import Link from "next/link";
import { demChoChot } from "@kiosk-ai/shared/utils";
import { Bang, ChanBang, DONG, TD, TheBang, TieuDeThe } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { NHAN_VANG, NHAN_XANH } from "@/components/common/ui";
import { dsChinhSach } from "@/features/records/queries";
import { SoiChu } from "@/components/common/SoiChu";

export const metadata = { title: "Chính sách" };
export const dynamic = "force-dynamic";

/** Nút "Sửa" nhỏ có viền ở cột thao tác. */
const NUT_SUA = "inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-the px-2.5 text-xs font-medium text-ink transition hover:bg-soft";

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
              <b className="font-semibold">{soChoChot} trang</b> còn số liệu tạm chờ chốt (chữ trong [[ ]], web tô vàng), chưa cho Google lập chỉ mục. Chốt xong thì bỏ cặp ngoặc rồi xuất bản.
            </span>
          </p>
        ) : null}
        <TheBang
          dau={<TieuDeThe ten="Trang chính sách" mo="Mỗi lần xuất bản tăng một phiên bản. Khách đồng ý chính sách lúc gửi form được lưu kèm số phiên bản." />}
          chan={<ChanBang tong={ds.length} trang={1} moiTrang={Math.max(1, ds.length)} donVi="trang" href={() => "/chinh-sach"} />}
        >
          <Bang cot={["STT", "Trang", "Số mục", "Áp dụng từ", "Chờ chốt", "Phiên bản", "Trạng thái", "Thao tác"]} canPhai={[2, 7]} trong={!ds.length ? "Chưa nạp dữ liệu. Vào Tổng quan để nạp." : undefined}>
            {ds.map((bg, i) => {
              const c = bg.banNhap ?? bg.giaTri;
              const n = demChoChot(c);
              return (
                <tr key={bg._id} className={DONG}>
                  <td className={`${TD} w-12 text-ink-3 tabular-nums`}>{i + 1}</td>
                  <td className={`${TD} min-w-[14rem]`}>
                    <Link href={`/chinh-sach/${bg._id}`} className="font-medium text-ink hover:text-brand-chu">
                      {c.ten}
                    </Link>
                    <p className="mt-0.5 font-mono text-xs text-ink-3">/{bg._id}</p>
                  </td>
                  <td className={`${TD} text-right text-ink-2 tabular-nums`}>{c.muc.length}</td>
                  <td className={`${TD} text-ink-2`}>
                    <SoiChu chu={c.apDungTu} />
                  </td>
                  <td className={TD}>{n ? <span className={NHAN_VANG}>{n} chỗ</span> : <span className={NHAN_XANH}>Đã chốt</span>}</td>
                  <td className={`${TD} whitespace-nowrap text-ink-2 tabular-nums`}>Bản {bg.phienBan}</td>
                  <td className={TD}>{bg.banNhap ? <span className={NHAN_VANG}>Chưa xuất bản</span> : <span className={NHAN_XANH}>Đã xuất bản</span>}</td>
                  <td className={`${TD} w-px text-right`}>
                    <Link href={`/chinh-sach/${bg._id}`} className={NUT_SUA}>
                      <BieuTuong ten="pen" className="h-3.5 w-3.5" />
                      Sửa
                    </Link>
                  </td>
                </tr>
              );
            })}
          </Bang>
        </TheBang>
      </ThanTrang>
    </>
  );
}
