import { mocSua } from "@/lib/moc-sua";
import Link from "@/components/common/Link";
import { KhongTimThay } from "@/components/common/KhongTimThay";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { SoDienThoai } from "@/components/common/SoDienThoai";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { DongTT, DsThongTin, TheMuc } from "@/features/recruitment/components/ChiTiet";
import { FormHoSo } from "@/features/recruitment/components/FormHoSo";
import { NUT_PHU } from "@/components/common/ui";
import { dsNguoiNhanViec } from "@/features/settings/queries";
import { dsViTri, motHoSo, motViTri } from "@/features/recruitment/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { TT_HO_SO } from "@/lib/trang-thai";
import { qt } from "@/lib/duong-goc";

export const metadata = { title: "Hồ sơ ứng tuyển" };
export const dynamic = "force-dynamic";

/*
 * Chi tiết hồ sơ: trái là thông tin ứng viên, CV và phần giới thiệu (đọc trước), phải là xử lý và lịch sử.
 * Nút Lưu nằm ở đầu trang. Mobile xếp dọc theo đúng thứ tự đó.
 */
export default async function HoSo({ params }: { params: Promise<{ ma: string }> }) {
  const { ma } = await params;
  let hs;
  let vt;
  let nguoi;
  let tenVt = new Map<string, string>();
  try {
    [hs, nguoi] = await Promise.all([motHoSo(ma), dsNguoiNhanViec()]);
    vt = hs?.viTri ? await motViTri(hs.viTri) : null;
    if (hs?.cungNguoi.length) tenVt = new Map((await dsViTri()).map((v) => [v._id, v.giaTri.ten]));
  } catch (e) {
    return <LoiKetNoi muc="Tuyển dụng" chiTiet={loiCua(e)} />;
  }
  if (!hs) return <KhongTimThay muc="Tuyển dụng" loai="hồ sơ" ma={ma} ve="/tuyen-dung?tab=ho-so" nutVe="Về danh sách hồ sơ" />;
  const lichSu = [...hs.lichSu].reverse();
  const dau = {
    trangThai: hs.trangThai === "moi" ? "da-xem" : hs.trangThai,
    phongVan: hs.phongVan ?? { ngay: "", gio: "", nguoi: [], diaDiem: "" },
    ketQua: { diem: hs.ketQua?.diem ?? "", nhanXet: hs.ketQua?.nhanXet ?? "", lyDo: hs.ketQua?.lyDo ?? "" },
  };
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
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-w-0 space-y-5">
            <TheMuc icon="nguoi" ten="Thông tin ứng viên" than="px-5 py-2">
              <DsThongTin>
                <DongTT rong nhan="Ứng tuyển">
                  {vt ? (
                    <Link href={`/tuyen-dung/${vt._id}`} className="text-brand-chu hover:underline">
                      {vt.giaTri.ten}
                    </Link>
                  ) : (
                    "Hồ sơ chung"
                  )}
                </DongTT>
                <DongTT rong nhan="Điện thoại">
                  <SoDienThoai loai="ho-so" ma={hs._id} soChe={hs.soDienThoai} />
                </DongTT>
                <DongTT rong nhan="Email">
                  <SoDienThoai la="email" loai="ho-so" ma={hs._id} soChe={hs.email} />
                </DongTT>
                {hs.kinhNghiem ? <DongTT rong nhan="Kinh nghiệm">{hs.kinhNghiem}</DongTT> : null}
                <DongTT rong nhan="Liên kết">
                  {!hs.lienKet ? (
                    <span className="text-ink-3">Không ghi</span>
                  ) : /^https?:\/\//.test(hs.lienKet) ? (
                    <a href={hs.lienKet} target="_blank" rel="noreferrer nofollow" className="break-all text-brand-chu hover:underline">
                      {hs.lienKet}
                    </a>
                  ) : (
                    hs.lienKet
                  )}
                </DongTT>
                <DongTT rong nhan="Nộp lúc">
                  <span className="tabular-nums">{ngayGio(hs.luc)}</span>
                  <span className="block text-xs text-ink-3">{hs.nguon}</span>
                </DongTT>
                {hs.cungNguoi.length ? (
                  <DongTT rong nhan="Hồ sơ khác của người này">
                    <ul className="space-y-1">
                      {hs.cungNguoi.map((x) => (
                        <li key={x._id}>
                          <Link href={`/tuyen-dung/ho-so/${x._id}`} className="text-brand-chu tabular-nums hover:underline">
                            {x._id}
                          </Link>{" "}
                          <span className="text-xs text-ink-2">
                            {tenVt.get(x.viTri) ?? "Hồ sơ chung"} · {ngayGio(x.luc)} · {TT_HO_SO[x.trangThai].ten}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <span className="mt-1 block text-xs text-ink-3">Chung số điện thoại hoặc email. Xem đủ các bản trước khi quyết định.</span>
                  </DongTT>
                ) : null}
                <DongTT rong nhan="Đồng ý dữ liệu cá nhân">
                  {hs.dongY ? <span className="tabular-nums">Có, {ngayGio(hs.dongY.luc)}</span> : <span className="text-loi">Không có bằng chứng</span>}
                </DongTT>
              </DsThongTin>
            </TheMuc>

            <TheMuc icon="ho-so" ten="CV đính kèm">
              {hs.cv ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink" title={hs.cv.ten}>
                      {hs.cv.ten}
                    </p>
                    <p className="text-xs text-ink-3">
                      <span className="tabular-nums">{hs.cv.kb} KB</span> · {hs.cv.duoi ? "Mỗi lần tải được ghi vào lịch sử" : "Hồ sơ cũ, chỉ còn tên tệp"}
                    </p>
                  </div>
                  {hs.cv.duoi ? (
                    <a href={qt(`/tuyen-dung/ho-so/${encodeURIComponent(hs._id)}/cv`)} className={NUT_PHU} download>
                      <BieuTuong ten="tai-xuong" />
                      Tải CV
                    </a>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm text-ink-3">Ứng viên không gửi tệp CV.</p>
              )}
            </TheMuc>

            <TheMuc icon="thu-gioi-thieu" ten="Giới thiệu của ứng viên">
              {hs.gioiThieu ? <p className="text-sm leading-relaxed whitespace-pre-line text-ink">{hs.gioiThieu}</p> : <p className="text-sm text-ink-3">Ứng viên không viết giới thiệu.</p>}
            </TheMuc>
          </div>

          <div className="space-y-5">
            <TheMuc icon="xu-ly" ten="Xử lý hồ sơ">
              <FormHoSo
                // Chỉ dựng lại form khi dữ liệu của form đổi; bấm "Hiện số", tải CV chỉ thêm lịch sử thì giữ chỗ đang sửa.
                key={`${JSON.stringify(dau)}|${mocSua(hs.suaLuc)}`}
                nen={mocSua(hs.suaLuc)}
                ma={hs._id}
                moi={hs.trangThai === "moi"}
                nguoi={nguoi}
                dau={dau}
              />
            </TheMuc>
            <TheMuc icon="lich-su" ten="Lịch sử" dem={lichSu.length}>
              {lichSu.length ? (
                <ol className="space-y-3">
                  {lichSu.map((l, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-brand" : "bg-line"}`} aria-hidden="true" />
                      <div className="min-w-0 text-sm">
                        <p className="break-words text-ink first-letter:uppercase">{l.viec}</p>
                        <p className="text-xs text-ink-3">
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
        </div>
      </ThanTrang>
    </>
  );
}
