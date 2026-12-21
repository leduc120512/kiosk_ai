import Link from "next/link";
import { notFound } from "next/navigation";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { SoDienThoai } from "@/components/common/SoDienThoai";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { DongTT, DsThongTin, IconTd, TheMuc, TieuDeNho } from "@/features/recruitment/components/ChiTiet";
import { FormHoSo } from "@/features/recruitment/components/FormHoSo";
import { NUT_PHU } from "@/components/common/ui";
import { dsNguoiNhanViec } from "@/features/settings/queries";
import { motHoSo, motViTri } from "@/features/recruitment/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { TT_HO_SO } from "@/lib/trang-thai";
import { qt } from "@/lib/duong-goc";

export const metadata = { title: "Hồ sơ ứng tuyển" };
export const dynamic = "force-dynamic";

/*
 * Chi tiết hồ sơ theo màn chi tiết Đề xuất của ERP Long Đỗ (04-chi-tiet): cột trái thông tin ứng viên và tài liệu
 * đính kèm (Tải CV), giữa thư giới thiệu và xử lý hồ sơ, phải lịch sử xử lý. Nút Lưu nằm ở đầu trang.
 */
export default async function HoSo({ params }: { params: Promise<{ ma: string }> }) {
  const { ma } = await params;
  let hs;
  let vt;
  let nguoi;
  try {
    [hs, nguoi] = await Promise.all([motHoSo(ma), dsNguoiNhanViec()]);
    vt = hs?.viTri ? await motViTri(hs.viTri) : null;
  } catch (e) {
    return <LoiKetNoi muc="Tuyển dụng" chiTiet={loiCua(e)} />;
  }
  if (!hs) notFound();
  const chu = hs.hoTen.split(" ").at(-1)?.charAt(0) ?? "?";
  const lichSu = [...hs.lichSu].reverse();
  return (
    <>
      <DauTrang
        muc="Tuyển dụng"
        hrefMuc="/tuyen-dung"
        veLai={vt ? `/tuyen-dung/${vt._id}` : "/tuyen-dung?tab=ho-so"}
        tieuDe={hs.hoTen}
        dem={hs._id}
        hanhDong={<NhanTrangThai nhan={TT_HO_SO[hs.trangThai]} />}
      />
      <ThanTrang>
        <div className="grid items-start gap-5 sm:grid-cols-[19rem_minmax(0,1fr)_19rem]">
          {/* Cột trái: thông tin ứng viên, tài liệu đính kèm */}
          <TheMuc
            icon="nguoi"
            ten="Thông tin ứng viên"
            than="px-5 pt-4 pb-5"
            chan={
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-ink tabular-nums">{hs._id}</span>
                <span className="text-ink-3 tabular-nums">{ngayGio(hs.luc)}</span>
              </div>
            }
          >
            <div className="flex items-center gap-3 pb-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-nhat text-base font-bold text-brand-chu">{chu}</span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{hs.hoTen}</p>
                <p className="text-xs text-ink-2">
                  Ứng tuyển{" "}
                  {vt ? (
                    <Link href={`/tuyen-dung/${vt._id}`} className="font-medium text-brand-chu hover:underline">
                      {vt.giaTri.ten}
                    </Link>
                  ) : (
                    "hồ sơ chung"
                  )}
                </p>
              </div>
            </div>
            <div className="border-t border-line-nhat">
              <DsThongTin>
                <DongTT nhan="Điện thoại">
                  <SoDienThoai loai="ho-so" ma={hs._id} soChe={hs.soDienThoai} />
                </DongTT>
                <DongTT nhan="Email">
                  <a href={`mailto:${hs.email}`} className="text-brand-chu hover:underline">
                    {hs.email}
                  </a>
                </DongTT>
                <DongTT nhan="Kinh nghiệm">{hs.kinhNghiem || <span className="font-normal text-ink-3">Không ghi</span>}</DongTT>
                <DongTT nhan="Nguồn">{hs.nguon}</DongTT>
                <DongTT nhan="Nộp lúc">
                  <span className="tabular-nums">{ngayGio(hs.luc)}</span>
                </DongTT>
                <DongTT nhan="Liên kết">{hs.lienKet || <span className="font-normal text-ink-3">Không ghi</span>}</DongTT>
                <DongTT nhan="Đồng ý dữ liệu">
                  {hs.dongY ? <span className="tabular-nums">Có, {ngayGio(hs.dongY.luc)}</span> : <span className="text-loi">Không có bằng chứng</span>}
                </DongTT>
              </DsThongTin>
            </div>

            <div className="mt-4 space-y-3 border-t border-line-nhat pt-4">
              <TieuDeNho ten="Tài liệu đính kèm" dem={hs.cv ? 1 : 0} />
              {hs.cv ? (
                <div className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-nhat text-brand-chu">
                    <IconTd ten="ho-so" className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink" title={hs.cv.ten}>
                      {hs.cv.ten}
                    </p>
                    <p className="text-xs text-ink-3 tabular-nums">{hs.cv.kb} KB</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-ink-3">Ứng viên không gửi tệp CV.</p>
              )}
              {hs.cv?.duoi ? (
                <>
                  <a href={qt(`/tuyen-dung/ho-so/${encodeURIComponent(hs._id)}/cv`)} className={`${NUT_PHU} w-full`}>
                    <BieuTuong ten="tai-xuong" />
                    Tải CV
                  </a>
                  <p className="text-xs text-ink-3">Mỗi lần tải được ghi vào lịch sử hồ sơ.</p>
                </>
              ) : hs.cv ? (
                <p className="text-xs text-ink-3">Hồ sơ gửi trước khi có kho CV: chỉ có tên và dung lượng tệp.</p>
              ) : null}
            </div>
          </TheMuc>

          {/* Cột giữa: thư giới thiệu, xử lý hồ sơ */}
          <div className="min-w-0 space-y-5">
            <TheMuc icon="thu-gioi-thieu" ten="Giới thiệu của ứng viên">
              {hs.gioiThieu ? (
                <p className="text-sm leading-relaxed whitespace-pre-line text-ink">{hs.gioiThieu}</p>
              ) : (
                <p className="text-sm text-ink-3">Ứng viên không viết giới thiệu.</p>
              )}
            </TheMuc>
            <TheMuc icon="xu-ly" ten="Xử lý hồ sơ">
              <FormHoSo
                key={`${hs.trangThai}|${hs.lichSu.length}`}
                ma={hs._id}
                moi={hs.trangThai === "moi"}
                nguoi={nguoi}
                dau={{
                  trangThai: hs.trangThai === "moi" ? "da-xem" : hs.trangThai,
                  phongVan: hs.phongVan ?? { ngay: "", gio: "", nguoi: [], diaDiem: "" },
                  ketQua: { diem: hs.ketQua?.diem ?? "", nhanXet: hs.ketQua?.nhanXet ?? "", lyDo: hs.ketQua?.lyDo ?? "" },
                }}
              />
            </TheMuc>
          </div>

          {/* Cột phải: lịch sử xử lý */}
          <TheMuc icon="lich-su" ten="Lịch sử xử lý" dem={lichSu.length}>
            {lichSu.length ? (
              <ol className="space-y-4">
                {lichSu.map((l, i) => (
                  <li key={i} className="relative flex gap-3">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-brand" : "bg-line"}`} aria-hidden="true" />
                    <div className="min-w-0 text-sm">
                      <p className="text-ink">{l.viec}</p>
                      <p className="mt-0.5 text-xs text-ink-3">
                        {l.ai} · <span className="tabular-nums">{ngayGio(l.luc)}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-ink-3">Chưa có thao tác nào.</p>
            )}
          </TheMuc>
        </div>
      </ThanTrang>
    </>
  );
}
