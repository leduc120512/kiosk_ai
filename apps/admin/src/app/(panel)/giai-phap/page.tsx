import Link from "@/components/common/Link";
import { NutThuTu } from "@/features/records/components/NutThuTu";
import { Bang, ChanBang, COT_PHU, DONG, TD, TheBang, TieuDeThe } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { NHAN_VANG, NHAN_XANH } from "@/components/common/ui";
import { dsGiaiPhap } from "@/features/records/queries";

export const metadata = { title: "Giải pháp" };
export const dynamic = "force-dynamic";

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
      <DauTrang muc="Giải pháp" tieuDe="Giải pháp" dem={`${ds.length} giải pháp`} />
      <ThanTrang>
        <TheBang
          dau={<TieuDeThe ten="Danh sách giải pháp" mo="Bấm một dòng để sửa trang đó. Thứ tự ở đây là thứ tự trên menu và trang chủ, đổi bằng mũi tên là web cập nhật ngay." />}
          chan={<ChanBang tong={ds.length} trang={1} moiTrang={Math.max(1, ds.length)} donVi="giải pháp" href={() => "/giai-phap"} them={soNhap ? <span className="text-ink-3">· {soNhap} trang có bản nháp chưa xuất bản</span> : null} />}
        >
          <Bang cot={["STT", "Giải pháp", "Phiên bản", "Trạng thái", "Thứ tự"]} canPhai={[4]} anMobile={[0, 2, 3]} trong={!ds.length ? "Chưa có dữ liệu. Vào Bảng tin để nạp." : undefined}>
            {ds.map((bg, i) => {
              const g = bg.banNhap ?? bg.giaTri;
              return (
                <tr key={bg._id} className={`relative ${DONG}`}>
                  <td className={`${TD} ${COT_PHU} w-12 text-ink-3 tabular-nums`}>{i + 1}</td>
                  <td className={TD}>
                    <Link href={`/giai-phap/${bg._id}`} className="font-medium text-ink after:absolute after:inset-0 hover:text-brand-chu">
                      {g.ten}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-xs text-ink-3">{g.tomTat}</p>
                    {bg.banNhap ? <span className={`${NHAN_VANG} mt-1 inline-block sm:hidden`}>Chưa xuất bản</span> : null}
                  </td>
                  <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2 tabular-nums`}>Bản {bg.phienBan}</td>
                  <td className={`${TD} ${COT_PHU} whitespace-nowrap`}>{bg.banNhap ? <span className={NHAN_VANG}>Chưa xuất bản</span> : <span className={NHAN_XANH}>Đã xuất bản</span>}</td>
                  <td className={`${TD} w-0.25`}>
                    <div className="relative z-10 flex justify-end">
                      <NutThuTu slug={bg._id} dau={i === 0} cuoi={i === ds.length - 1} ten={g.ten} />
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
