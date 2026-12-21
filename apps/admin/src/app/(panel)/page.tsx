import Link from "next/link";
import { BieuDoCot } from "@/features/dashboard/components/BieuDoCot";
import { BieuDoThanh } from "@/features/dashboard/components/BieuDoThanh";
import { AnhChu } from "@/components/common/AnhChu";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { NutNapDuLieu } from "@/features/dashboard/components/NutNapDuLieu";
import { NUT_CHINH, THE } from "@/components/common/ui";
import { tongQuan } from "@/features/dashboard/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { NGUON_YEU_CAU, TT_HO_SO, TT_YEU_CAU } from "@/lib/trang-thai";
import type { NguonYeuCau, TrangThaiHoSo, TrangThaiYeuCau } from "@/lib/kieu";

export const metadata = { title: "Bảng tin" };
export const dynamic = "force-dynamic";

/*
 * Tổng quan theo màn Tổng quan của ERP Long Đỗ (ảnh ANH-DEMO-DEVELOP/01-tong-quan.png):
 * - Hàng số liệu là MỘT thẻ trắng chia cột bằng vạch dọc mờ: chấm màu + tên, số lớn, dòng phụ nhỏ.
 * - Các thẻ dưới: tiêu đề đậm, dòng phụ nhỏ, link "xem" chữ chàm nhỏ góc phải.
 */

/** Thẻ có tiêu đề (số đếm mờ sau tên như "Lịch sử duyệt (1)" ở ERP) và link xem thêm góc phải. */
function The({ tieuDe, dem, phu, href, chuLink, className = "", children }: { tieuDe: string; dem?: number; phu?: string; href?: string; chuLink?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`${THE} flex flex-col p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold text-ink">
            {tieuDe}
            {dem !== undefined ? <span className="ml-1.5 text-sm font-normal text-ink-3 tabular-nums">({dem})</span> : null}
          </h2>
          {phu ? <p className="mt-0.5 text-xs text-ink-2">{phu}</p> : null}
        </div>
        {href ? (
          <Link href={href} className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-brand-chu hover:underline">
            {chuLink}
            <BieuTuong ten="phai" className="h-3 w-3" />
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function OTrong({ chu }: { chu: string }) {
  return <p className="py-8 text-center text-sm text-ink-3">{chu}</p>;
}

export default async function TongQuan() {
  let tq;
  try {
    tq = await tongQuan();
  } catch (e) {
    return <LoiKetNoi muc="Bảng tin" chiTiet={loiCua(e)} />;
  }
  const { soDem: so, nhatKy: log, nhap, soNhap, bieuDo: bd } = tq;

  if (!so.daNap)
    return (
      <>
        <DauTrang muc="Bảng tin" tieuDe="Bảng tin" />
        <ThanTrang>
          <section className={`${THE} max-w-2xl space-y-3 p-6`}>
            <h2 className="font-semibold">Chưa có dữ liệu</h2>
            <p className="text-sm text-ink-2">Nạp toàn bộ chữ, giải pháp, chính sách, bài viết, vị trí tuyển dụng, ảnh đang có trong code web vào cơ sở dữ liệu để bắt đầu.</p>
            <NutNapDuLieu />
          </section>
        </ThanTrang>
      </>
    );

  const tong30 = bd.ngay.reduce((t, x) => t + x.n, 0);
  // Chấm màu theo nghĩa: xanh là khách mới (việc cần làm ngay), chàm là số tổng, cam là đang chờ, tím là nội dung.
  const kpi: { ten: string; so: number; phu: string; cham: string; href: string }[] = [
    { ten: "Yêu cầu khách mới", so: so.yeuCauMoi, phu: "Chưa ai gọi lại", cham: "bg-ok", href: "/lien-he?tt=moi" },
    { ten: "Yêu cầu 30 ngày qua", so: tong30, phu: "Không tính rác", cham: "bg-brand", href: "/lien-he" },
    { ten: "Hồ sơ chưa xem", so: so.hoSoMoi, phu: "Ứng viên đang chờ", cham: "bg-warn", href: "/tuyen-dung?tab=ho-so&tt=moi" },
    { ten: "Chờ xuất bản", so: soNhap + so.baiNhap, phu: `${soNhap} chỗ sửa · ${so.baiNhap} bài nháp`, cham: "bg-violet", href: "/noi-dung" },
  ];
  // Vạch chia giữa các ô: mobile 2 cột (vạch dọc giữa, vạch ngang giữa hai hàng), desktop 4 cột một hàng.
  const vach = ["border-b sm:border-b-0", "border-b border-l sm:border-b-0", "sm:border-l", "border-l"];
  const ttYeuCau = (Object.keys(TT_YEU_CAU) as TrangThaiYeuCau[]).map((k) => ({ ten: TT_YEU_CAU[k].ten, n: bd.theoTrangThai.get(k) ?? 0, href: `/lien-he?tt=${k}` }));
  const nguon = (Object.keys(NGUON_YEU_CAU) as NguonYeuCau[]).map((k) => ({ ten: NGUON_YEU_CAU[k], n: bd.theoNguon.get(k) ?? 0 })).sort((a, b) => b.n - a.n);
  const ttHoSo = (Object.keys(TT_HO_SO) as TrangThaiHoSo[]).map((k) => ({ ten: TT_HO_SO[k].ten, n: bd.hoSoTheoTrangThai.get(k) ?? 0, href: `/tuyen-dung?tab=ho-so&tt=${k}` }));
  const choXuatBan = [
    ...nhap.map((x) => ({ ten: x.ten, loai: x.noi, phu: ngayGio(x.luc), href: x.href })),
    ...tq.baiNhap.map((p) => ({ ten: p.tieuDe, loai: "Bài nháp", phu: p.chuDe, href: `/bai-viet/${p._id}` })),
  ].slice(0, 6);

  return (
    <>
      <DauTrang
        muc="Bảng tin"
        tieuDe="Bảng tin"
        hanhDong={
          <Link href="/bai-viet/moi" className={NUT_CHINH}>
            <BieuTuong ten="plus" />
            Viết bài
          </Link>
        }
      />
      <ThanTrang>
        <div className="space-y-5">
          <div className={`${THE} grid grid-cols-2 overflow-hidden sm:grid-cols-4`}>
            {kpi.map((c, i) => (
              <Link key={c.ten} href={c.href} className={`group border-line px-5 py-4 transition hover:bg-soft/60 ${vach[i]}`}>
                <p className="flex items-center gap-2 text-sm text-ink-2">
                  <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${c.cham}`} />
                  <span className="truncate">{c.ten}</span>
                  <BieuTuong ten="phai" className="h-3.5 w-3.5 shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-brand-chu" />
                </p>
                <p className="mt-1.5 text-[1.75rem] leading-tight font-bold tracking-tight text-ink tabular-nums">{c.so}</p>
                <p className="mt-1 truncate text-xs text-ink-3">{c.phu}</p>
              </Link>
            ))}
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <The tieuDe="Yêu cầu khách theo ngày" phu={`30 ngày qua · ${tong30} yêu cầu, không tính rác`} href="/lien-he" chuLink="Liên hệ" className="sm:col-span-2">
              <BieuDoCot ds={bd.ngay} donVi="yêu cầu" moTa="Số yêu cầu khách mỗi ngày trong 30 ngày qua" />
            </The>
            <The tieuDe="Yêu cầu theo trạng thái" phu="Tất cả yêu cầu">
              <BieuDoThanh ds={ttYeuCau} donVi="yêu cầu" />
            </The>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <The tieuDe="Khách đến từ đâu" phu="Nơi khách để lại thông tin">
              <BieuDoThanh ds={nguon} donVi="yêu cầu" />
            </The>
            <The tieuDe="Hồ sơ ứng tuyển" phu="Theo bước xử lý" href="/tuyen-dung?tab=ho-so" chuLink="Xem hồ sơ">
              <BieuDoThanh ds={ttHoSo} donVi="hồ sơ" />
            </The>
            <The tieuDe="Hồ sơ theo vị trí" phu="Vị trí nhiều hồ sơ nhất" href="/tuyen-dung" chuLink="Tuyển dụng">
              <BieuDoThanh ds={bd.hoSoTheoViTri.slice(0, 6)} donVi="hồ sơ" />
            </The>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <The tieuDe="Yêu cầu khách mới" dem={so.yeuCauMoi} href="/lien-he?tt=moi" chuLink="Tất cả">
              {tq.yeuCauMoi.length ? (
                <ul className="-my-2 divide-y divide-line-nhat">
                  {tq.yeuCauMoi.map((y) => (
                    <li key={y._id}>
                      <Link href={`/lien-he/${y._id}`} className="group flex items-center gap-3 py-2.5">
                        <AnhChu ten={y.hoTen} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink group-hover:text-brand-chu">{y.hoTen}</span>
                          <span className="block truncate text-xs text-ink-2">{y.nhuCau}</span>
                        </span>
                        <span className="shrink-0 text-right text-xs text-ink-3">
                          <span className="block">{NGUON_YEU_CAU[y.nguon]}</span>
                          <span className="block tabular-nums">{ngayGio(y.luc)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <OTrong chu="Không có yêu cầu mới." />
              )}
            </The>
            <The tieuDe="Chờ xuất bản" dem={soNhap + so.baiNhap} href="/noi-dung" chuLink="Trang web">
              {choXuatBan.length ? (
                <ul className="-my-2 divide-y divide-line-nhat">
                  {choXuatBan.map((x, i) => (
                    <li key={i}>
                      <Link href={x.href} className="group block py-2.5">
                        <span className="block truncate text-sm font-medium text-ink group-hover:text-brand-chu">{x.ten}</span>
                        <span className="mt-0.5 flex items-center gap-2 text-xs text-ink-3">
                          <span className="shrink-0 rounded-md bg-soft px-1.5 py-0.5 font-medium text-ink-2">{x.loai}</span>
                          <span className="truncate">{x.phu}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <OTrong chu="Không có gì chờ xuất bản." />
              )}
            </The>
            <The tieuDe="Hoạt động gần đây" href="/nhat-ky" chuLink="Nhật ký">
              {log.length ? (
                <ol className="space-y-3">
                  {log.map((l, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-ink-2">
                          <span className="font-medium text-ink">{l.ai}</span> {l.viec}
                        </span>
                        <span className="block text-xs text-ink-3 tabular-nums">{ngayGio(l.luc)}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <OTrong chu="Chưa có hoạt động." />
              )}
            </The>
          </div>
        </div>
      </ThanTrang>
    </>
  );
}
