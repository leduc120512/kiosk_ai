import { mocSua } from "@/lib/moc-sua";
import { KhongTimThay } from "@/components/common/KhongTimThay";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { FormXuLyYeuCau } from "@/features/contacts/components/FormXuLyYeuCau";
import { SoDienThoai } from "@/components/common/SoDienThoai";
import { BieuTuong, type TenBieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { THE } from "@/components/common/ui";
import { dsNguoiNhanViec, dsPhongBan } from "@/features/settings/queries";
import { motYeuCau } from "@/features/contacts/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { NGUON_YEU_CAU, PHONG_BAN_THEO_NHU_CAU, TT_YEU_CAU } from "@/lib/trang-thai";

export const metadata = { title: "Yêu cầu tư vấn" };
export const dynamic = "force-dynamic";

/*
 * Chi tiết một yêu cầu: trái là nội dung khách để lại (đọc trước), phải là phần xử lý và lịch sử.
 * Nút quay lại, trạng thái, nút lưu nằm trên đầu trang. Mobile xếp dọc: khách để lại, xử lý, lịch sử.
 */

/** Đầu thẻ: biểu tượng chàm + tiêu đề, kẻ dưới (như "Thông tin đề xuất", "Trao đổi" ở ERP). */
function DauThe({ ic, ten, dem }: { ic: TenBieuTuong; ten: string; dem?: number }) {
  return (
    <div className="flex items-center gap-2 border-b border-line px-5 py-4">
      <BieuTuong ten={ic} className="h-4 w-4 shrink-0 text-brand-chu" />
      <h2 className="font-semibold text-ink">{ten}</h2>
      {dem !== undefined ? <span className="text-sm text-ink-3 tabular-nums">({dem})</span> : null}
    </div>
  );
}

/** Dòng thông tin: nhãn cột hẹp bên trái, giá trị rộng bên phải (mobile xếp dọc). */
function Dong({ nhan, children }: { nhan: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-line-nhat py-3 last:border-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-ink-2">{nhan}</dt>
      <dd className="min-w-0 text-ink">{children}</dd>
    </div>
  );
}

const KHONG = <span className="font-normal text-ink-3">Không ghi</span>;

export default async function YeuCau({ params }: { params: Promise<{ ma: string }> }) {
  const { ma } = await params;
  let du;
  try {
    du = await Promise.all([motYeuCau(ma), dsPhongBan(), dsNguoiNhanViec()]);
  } catch (e) {
    return <LoiKetNoi muc="Liên hệ" chiTiet={loiCua(e)} />;
  }
  const [y, pb, nguoi] = du;
  if (!y) return <KhongTimThay muc="Liên hệ" loai="yêu cầu" ma={ma} ve="/lien-he" nutVe="Về danh sách yêu cầu" />;
  const phong = pb.find((p) => p._id === (PHONG_BAN_THEO_NHU_CAU[y.nhuCau] ?? "tu-van"));
  const lichSu = [...y.lichSu].reverse();
  return (
    <>
      <DauTrang muc="Liên hệ" hrefMuc="/lien-he" veLai="/lien-he" tieuDe={y.hoTen} dem={y._id} hanhDong={<NhanTrangThai nhan={TT_YEU_CAU[y.trangThai]} />} />
      <ThanTrang>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section className={`${THE} overflow-hidden`}>
            <DauThe ic="khach" ten="Khách để lại" />
            <div className="border-b border-line px-5 py-5">
              <p className="text-xs text-ink-3">Cần tư vấn về</p>
              <p className="mt-1 text-lg leading-snug font-semibold text-ink">{y.nhuCau}</p>
              {y.moTa ? <p className="mt-3 rounded-lg bg-soft px-4 py-3 text-sm leading-relaxed whitespace-pre-line text-ink">{y.moTa}</p> : <p className="mt-2 text-sm text-ink-3">Khách không ghi thêm mô tả.</p>}
            </div>
            <dl className="px-5 py-2 text-sm">
              <Dong nhan="Số điện thoại">
                <SoDienThoai loai="yeu-cau" ma={y._id} soChe={y.soDienThoai} />
              </Dong>
              <Dong nhan="Công ty">{y.congTy || KHONG}</Dong>
              <Dong nhan="Gửi lúc">
                <span className="tabular-nums">{ngayGio(y.luc)}</span>
              </Dong>
              <Dong nhan="Gửi từ">
                {NGUON_YEU_CAU[y.nguon]} <span className="text-ink-3">· trang {y.trang}</span>
              </Dong>
              <Dong nhan="Phòng phụ trách">
                {phong ? (
                  <>
                    {phong.ten} {phong.email ? <span className="text-ink-3">· {phong.email}</span> : null}
                  </>
                ) : (
                  KHONG
                )}
                <p className="mt-0.5 text-xs text-ink-3">Hệ thống chưa tự gửi thư báo cho phòng này.</p>
              </Dong>
              <Dong nhan="Đồng ý dữ liệu cá nhân">{y.dongY ? `Có, lúc ${ngayGio(y.dongY.luc)} (chính sách bản ${y.dongY.phienBan})` : <span className="text-loi">Không có bằng chứng</span>}</Dong>
            </dl>
          </section>

          <div className="space-y-5">
            <section className={`${THE} overflow-hidden`}>
              <DauThe ic="pen" ten="Xử lý" />
              <div className="px-5 py-4">
                <FormXuLyYeuCau key={`${y.trangThai}|${y.phuTrach}|${y.ghiChu}|${mocSua(y.suaLuc)}`} ma={y._id} trangThai={y.trangThai} phuTrach={y.phuTrach} ghiChu={y.ghiChu} nen={mocSua(y.suaLuc)} nguoi={nguoi} />
              </div>
            </section>
            <section className={`${THE} overflow-hidden`}>
              <DauThe ic="nhat-ky" ten="Lịch sử" dem={lichSu.length} />
              <div className="px-5 py-4">
                {lichSu.length ? (
                  <ol className="space-y-3 text-sm">
                    {lichSu.map((l, i) => (
                      <li key={i} className="flex gap-2.5">
                        <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i ? "bg-line" : "bg-brand"}`} />
                        <span className="min-w-0">
                          <span className="block break-words text-ink first-letter:uppercase">{l.viec}</span>
                          <span className="block text-xs text-ink-3">
                            {l.ai} · <span className="tabular-nums">{ngayGio(l.luc)}</span>
                          </span>
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-ink-3">Chưa có thao tác nào.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </ThanTrang>
    </>
  );
}
