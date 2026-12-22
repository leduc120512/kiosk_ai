import { OTimCongCu } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { DanhSachTrang } from "@/features/content/components/DanhSachTrang";
import { ThanhXuatBan } from "@/features/content/components/ThanhXuatBan";
import { dsTrang, type TrangTomTat } from "@/features/content/queries";

/** Khung mục Trang: đầu trang có nút Xuất bản; trái là ô tìm và danh sách trang; phải là bảng chữ của trang đang chọn. */
export default async function KhungNoiDung({ children }: { children: React.ReactNode }) {
  let ds: TrangTomTat[];
  try {
    ds = await dsTrang();
  } catch (e) {
    return <LoiKetNoi muc="Trang" chiTiet={loiCua(e)} />;
  }
  const soSua = ds.reduce((a, t) => a + t.soSua, 0);
  const soO = ds.reduce((a, t) => a + t.soO, 0);
  return (
    <>
      <DauTrang muc="Trang" hrefMuc="/noi-dung" tieuDe="Trang" dem={`${soO.toLocaleString("vi-VN")} ô chữ`} hanhDong={<ThanhXuatBan soSua={soSua} />} />
      <ThanTrang>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 sm:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="space-y-3 sm:sticky sm:top-20">
            <OTimCongCu action="/noi-dung" giaTri="" goiY="Tìm chữ trên toàn web" rong="" />
            <div className="overflow-hidden rounded-xl bg-the shadow-the">
              <p className="border-b border-line px-4 py-3 text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase">Trang trên web</p>
              {ds.length ? <DanhSachTrang ds={ds} /> : <p className="p-4 text-sm text-ink-3">Chưa có dữ liệu. Vào Bảng tin để nạp.</p>}
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </ThanTrang>
    </>
  );
}
