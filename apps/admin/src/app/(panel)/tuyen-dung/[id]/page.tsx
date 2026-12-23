import { mocSua } from "@/lib/moc-sua";
import { KhongTimThay } from "@/components/common/KhongTimThay";
import type { ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { homNayVn } from "@kiosk-ai/shared/utils";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { ChanBang, TheBang, TieuDeThe } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { BangHoSo } from "@/features/recruitment/components/BangHoSo";
import { DongTT } from "@/features/recruitment/components/ChiTiet";
import { SuaViTri } from "@/features/recruitment/components/SuaViTri";
import { ngayGio } from "@/lib/dinh-dang";
import { dsHoSo, motViTri } from "@/features/recruitment/queries";
import { TT_VI_TRI } from "@/lib/trang-thai";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";

export const metadata = { title: "Vị trí tuyển dụng" };
export const dynamic = "force-dynamic";

const TRONG: ViTriTuyenDung = {
  id: "",
  ten: "",
  bieuTuong: "nguoi",
  phongBan: "",
  diaDiem: "Hà Nội",
  hinhThuc: "toan-thoi-gian",
  kinhNghiem: "",
  hanNop: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
  viecLam: [""],
  yeuCau: [""],
  diemCong: [],
};

/** Chi tiết một vị trí: trái là tin tuyển dụng và hồ sơ đã nộp, phải là thiết lập. */
export default async function ViTri({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ trang?: string }> }) {
  const { id } = await params;
  const moi = id === "moi";
  let du;
  try {
    du = await Promise.all([moi ? Promise.resolve(null) : motViTri(id), moi ? Promise.resolve({ ds: [], tong: 0, trang: 1 }) : dsHoSo(id, "", "", trangSo((await searchParams).trang))]);
  } catch (e) {
    return <LoiKetNoi muc="Tuyển dụng" chiTiet={loiCua(e)} />;
  }
  const [v, hs] = du;
  if (!moi && !v) return <KhongTimThay muc="Tuyển dụng" loai="vị trí" ma={id} ve="/tuyen-dung" nutVe="Về danh sách vị trí" />;
  // Cùng luật với web khách: đang tuyển và còn hạn nộp (tính theo ngày Việt Nam) thì mới hiện.
  const conHan = !!v && v.giaTri.hanNop >= homNayVn();
  const dangHien = v?.trangThai === "dang-tuyen" && conHan;
  return (
    <>
      <DauTrang
        muc="Tuyển dụng"
        hrefMuc="/tuyen-dung"
        veLai="/tuyen-dung"
        tieuDe={v ? v.giaTri.ten : "Thêm vị trí"}
        dem={v ? v.giaTri.phongBan || undefined : undefined}
        hanhDong={v && !dangHien ? <NhanTrangThai nhan={v.trangThai === "dang-tuyen" ? { ...TT_VI_TRI["tam-dung"], ten: "Hết hạn nộp" } : TT_VI_TRI[v.trangThai]} /> : null}
      />
      <ThanTrang>
        <SuaViTri
          key={v ? `${v._id}|${v.suaLuc?.getTime() ?? 0}` : "moi"}
          idCu={v?._id ?? null}
          dau={v?.giaTri ?? TRONG}
          trangThai={v?.trangThai ?? "dang-tuyen"}
          dangHien={dangHien}
          soLuong={v?.soLuong ?? 1}
          lyDo={v?.lyDo ?? ""}
          nen={mocSua(v?.suaLuc)}
          chuaXong={v?.chuaXong ?? 0}
          thongTin={
            v ? (
              <>
                <DongTT nhan="Hồ sơ đã nhận">{hs.tong}</DongTT>
                <DongTT nhan="Mã vị trí">
                  <span className="text-ink-2">{v._id}</span>
                </DongTT>
                {v.suaLuc ? (
                  <DongTT nhan="Sửa lần cuối">
                    <span className="tabular-nums">{ngayGio(v.suaLuc)}</span>
                    {v.suaBoi ? <span className="block text-xs font-normal text-ink-3">{v.suaBoi}</span> : null}
                  </DongTT>
                ) : null}
              </>
            ) : null
          }
        >
          {v ? (
            <TheBang
              dau={<TieuDeThe ten={`Hồ sơ ứng tuyển · ${hs.tong}`} mo="Ứng viên nộp vào vị trí này từ trang Tuyển dụng trên web." />}
              chan={<ChanBang tong={hs.tong} trang={hs.trang} moiTrang={MOI_TRANG} donVi="hồ sơ" href={(t) => `/tuyen-dung/${id}?trang=${t}`} />}
            >
              <BangHoSo ds={hs.ds} trong="Chưa có hồ sơ nộp vào vị trí này." />
            </TheBang>
          ) : null}
        </SuaViTri>
      </ThanTrang>
    </>
  );
}
