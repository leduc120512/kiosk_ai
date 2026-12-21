import Link from "next/link";
import { NutThuTu } from "@/features/records/components/NutThuTu";
import { Bang, ChanBang, DONG, MoTaTrang, TD, TheBang, TieuDeThe } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { NHAN_VANG, NHAN_XANH } from "@/components/common/ui";
import { dsGiaiPhap } from "@/features/records/queries";

export const metadata = { title: "Giải pháp" };
export const dynamic = "force-dynamic";

/** Nút "Sửa" nhỏ có viền ở cột thao tác. */
const NUT_SUA = "inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-the px-2.5 text-xs font-medium text-ink transition hover:bg-soft";

export default async function TrangGiaiPhap() {
  let ds: Awaited<ReturnType<typeof dsGiaiPhap>>;
  try {
    ds = await dsGiaiPhap();
  } catch (e) {
    return <LoiKetNoi muc="Giải pháp" chiTiet={loiCua(e)} />;
  }
  const soNhap = ds.filter((x) => x.banNhap).length;
  return (
    <>
      <DauTrang muc="Giải pháp" tieuDe="Giải pháp" dem={`${ds.length} trang`} />
      <ThanTrang>
        <MoTaTrang>Mỗi giải pháp là một trang /giai-phap/… trên web. Thứ tự ở đây là thứ tự trên menu, trang chủ, trang Giải pháp dịch vụ; bấm một dòng để sửa mọi chữ của trang đó.</MoTaTrang>
        <TheBang
          dau={<TieuDeThe ten="Danh sách giải pháp" mo="Dùng mũi tên ở cột thao tác để đổi thứ tự; đổi xong web cập nhật ngay." />}
          chan={<ChanBang tong={ds.length} trang={1} moiTrang={Math.max(1, ds.length)} donVi="giải pháp" href={() => "/giai-phap"} them={soNhap ? <span className="text-ink-3">· {soNhap} trang có bản nháp chưa xuất bản</span> : null} />}
        >
          <Bang cot={["STT", "Giải pháp", "Đường dẫn", "Phiên bản", "Trạng thái", "Thao tác"]} canPhai={[5]} trong={!ds.length ? "Chưa nạp dữ liệu. Vào Tổng quan để nạp." : undefined}>
            {ds.map((bg, i) => {
              const g = bg.banNhap ?? bg.giaTri;
              return (
                <tr key={bg._id} className={DONG}>
                  <td className={`${TD} w-12 text-ink-3 tabular-nums`}>{i + 1}</td>
                  <td className={`${TD} min-w-[16rem]`}>
                    <Link href={`/giai-phap/${bg._id}`} className="font-medium text-ink hover:text-brand-chu">
                      {g.ten}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 max-w-[36rem] text-xs text-ink-2">{g.tomTat}</p>
                  </td>
                  <td className={`${TD} font-mono text-xs whitespace-nowrap text-brand-chu`}>/giai-phap/{bg._id}</td>
                  <td className={`${TD} whitespace-nowrap text-ink-2 tabular-nums`}>Bản {bg.phienBan}</td>
                  <td className={TD}>{bg.banNhap ? <span className={NHAN_VANG}>Chưa xuất bản</span> : <span className={NHAN_XANH}>Đã xuất bản</span>}</td>
                  <td className={`${TD} w-px`}>
                    <div className="flex items-center justify-end gap-1">
                      <NutThuTu slug={bg._id} dau={i === 0} cuoi={i === ds.length - 1} ten={g.ten} />
                      <Link href={`/giai-phap/${bg._id}`} className={NUT_SUA}>
                        <BieuTuong ten="pen" className="h-3.5 w-3.5" />
                        Sửa
                      </Link>
                    </div>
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
