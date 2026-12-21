import { notFound } from "next/navigation";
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
 * Chi tiết theo màn chi tiết Đề xuất của ERP Long Đỗ (ảnh 04-chi-tiet.png), 3 cột:
 * trái là thông tin tóm tắt (nhãn trái, giá trị phải) và lịch sử; giữa là nội dung khách để lại; phải là phần xử lý.
 * Nút quay lại, trạng thái, nút lưu nằm trên đầu trang. Mobile xếp dọc.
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

/** Dòng tóm tắt cột trái: nhãn trái, giá trị phải. */
function DongTom({ nhan, children }: { nhan: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="shrink-0 text-ink-2">{nhan}</dt>
      <dd className="min-w-0 text-right font-medium text-ink">{children}</dd>
    </div>
  );
}

/** Dòng thông tin cột giữa: nhãn cột hẹp bên trái, giá trị rộng bên phải (mobile xếp dọc). */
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
  if (!y) notFound();
  const phong = pb.find((p) => p._id === (PHONG_BAN_THEO_NHU_CAU[y.nhuCau] ?? "tu-van"));
  const lichSu = [...y.lichSu].reverse();
  return (
    <>
      <DauTrang muc="Liên hệ" hrefMuc="/lien-he" veLai="/lien-he" tieuDe={y.hoTen} dem={y._id} hanhDong={<NhanTrangThai nhan={TT_YEU_CAU[y.trangThai]} />} />
      <ThanTrang>
        <div className="grid items-start gap-5 sm:grid-cols-[17rem_minmax(0,1fr)_20rem]">
          {/* Cột trái: tóm tắt, lịch sử. */}
          <aside className={`${THE} overflow-hidden`}>
            <DauThe ic="khach" ten="Thông tin yêu cầu" />
            <div className="px-5 py-4">
              <p className="text-xs text-ink-3">Cần tư vấn về</p>
              <p className="mt-1 text-lg leading-snug font-semibold text-ink">{y.nhuCau}</p>
              <dl className="mt-3 border-t border-line-nhat pt-2 text-sm">
                <DongTom nhan="Trạng thái">
                  <NhanTrangThai nhan={TT_YEU_CAU[y.trangThai]} />
                </DongTom>
                <DongTom nhan="Phụ trách">{y.phuTrach || <span className="font-normal text-ink-3">Chưa giao</span>}</DongTom>
                <DongTom nhan="Nguồn">{NGUON_YEU_CAU[y.nguon]}</DongTom>
                <DongTom nhan="Gửi lúc">
                  <span className="tabular-nums">{ngayGio(y.luc)}</span>
                </DongTom>
              </dl>
              <h3 className="mt-4 text-sm font-semibold text-ink">
                Lịch sử <span className="font-normal text-ink-3 tabular-nums">({lichSu.length})</span>
              </h3>
              {lichSu.length ? (
                <ol className="mt-2 space-y-3 text-sm">
                  {lichSu.map((l, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i ? "bg-line" : "bg-brand"}`} />
                      <span className="min-w-0">
                        <span className="block text-ink">{l.viec}</span>
                        <span className="block text-xs text-ink-3">
                          {l.ai} · <span className="tabular-nums">{ngayGio(l.luc)}</span>
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-1 text-xs text-ink-3">Chưa có thao tác nào.</p>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs">
              <span className="font-mono font-semibold text-ink">{y._id}</span>
              <span className="text-ink-3 tabular-nums">{ngayGio(y.luc)}</span>
            </div>
          </aside>

          {/* Cột giữa: nội dung khách để lại. */}
          <section className={`${THE} overflow-hidden`}>
            <DauThe ic="tong" ten="Khách để lại" />
            <div className="px-5 py-2">
              <dl className="text-sm">
                <Dong nhan="Họ tên">
                  <span className="font-medium">{y.hoTen}</span>
                </Dong>
                <Dong nhan="Số điện thoại">
                  <SoDienThoai loai="yeu-cau" ma={y._id} soChe={y.soDienThoai} />
                </Dong>
                <Dong nhan="Công ty">{y.congTy || KHONG}</Dong>
                <Dong nhan="Gửi từ trang">
                  <span className="font-mono text-xs">{y.trang}</span>
                </Dong>
                <Dong nhan="Thư báo">
                  {phong ? (
                    <>
                      Phòng <b className="font-semibold">{phong.ten}</b> {phong.email ? <span className="text-ink-2">({phong.email})</span> : <span className="text-warn">(chưa có email nhận)</span>}
                    </>
                  ) : (
                    KHONG
                  )}
                  <p className="mt-0.5 text-xs text-ink-3">Chưa gửi thư báo: hệ thống chưa có chức năng gửi thư (SMTP).</p>
                </Dong>
                <Dong nhan="Đồng ý dữ liệu cá nhân">{y.dongY ? `Có, lúc ${ngayGio(y.dongY.luc)} (chính sách bản ${y.dongY.phienBan})` : <span className="text-loi">Không có bằng chứng</span>}</Dong>
              </dl>
            </div>
            <div className="border-t border-line px-5 py-4">
              <h3 className="text-sm font-semibold text-ink">Mô tả của khách</h3>
              {y.moTa ? <p className="mt-2 rounded-lg bg-soft px-4 py-3 text-sm leading-relaxed whitespace-pre-line text-ink">{y.moTa}</p> : <p className="mt-1 text-sm text-ink-3">Khách không ghi mô tả.</p>}
            </div>
          </section>

          {/* Cột phải: xử lý (nút lưu đưa lên đầu trang). */}
          <section className={`${THE} overflow-hidden`}>
            <DauThe ic="pen" ten="Xử lý" />
            <div className="px-5 py-4">
              <FormXuLyYeuCau key={`${y.trangThai}|${y.phuTrach}|${y.ghiChu}`} ma={y._id} trangThai={y.trangThai} phuTrach={y.phuTrach} ghiChu={y.ghiChu} nguoi={nguoi} />
            </div>
          </section>
        </div>
      </ThanTrang>
    </>
  );
}
