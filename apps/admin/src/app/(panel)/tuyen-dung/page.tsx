import Link from "next/link";
import { boDau } from "@kiosk-ai/shared/utils";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { Bang, ChanBang, DONG, OTimCongCu, TabDem, TD, TheBang, ThanhCongCu, VienLoc } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { BangHoSo } from "@/features/recruitment/components/BangHoSo";
import { HINH_THUC, ngayNgan, VienCham } from "@/features/recruitment/components/ChiTiet";
import { NUT_CHINH } from "@/components/common/ui";
import { demHoSo, dsHoSo, dsViTri, lichPhongVan } from "@/features/recruitment/queries";
import { laTrangThai, ngayPhongVan, TT_HO_SO, TT_VI_TRI } from "@/lib/trang-thai";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";

export const metadata = { title: "Tuyển dụng" };
export const dynamic = "force-dynamic";

const NGAY = 86_400_000;
const TAB = ["dang-tuyen", "tam-dung", "da-dong", "tat-ca", "ho-so", "lich"] as const;
type Tab = (typeof TAB)[number];
const laTab = (x: string | undefined): x is Tab => TAB.some((t) => t === x);

/** Link trong trang Tuyển dụng, bỏ tham số rỗng (tab mặc định "dang-tuyen" không ghi). */
const lienKet = (p: Record<string, string>) => {
  const s = new URLSearchParams(Object.entries(p).filter(([k, v]) => v && !(k === "tab" && v === "dang-tuyen"))).toString();
  return s ? `/tuyen-dung?${s}` : "/tuyen-dung";
};

/*
 * Trang danh sách theo màn "Tất cả đề xuất" của ERP Long Đỗ: tab có số, hàng công cụ (tìm, lọc, nút Thêm),
 * một thẻ bảng chiếm hết ngang, chân thẻ "Hiển thị N ..." và số trang. Không có hàng thẻ số liệu trên đầu.
 */
export default async function TuyenDung({ searchParams }: { searchParams: Promise<{ tab?: string; tt?: string; q?: string; trang?: string }> }) {
  const sp = await searchParams;
  const tab: Tab = laTab(sp.tab) ? sp.tab : "dang-tuyen";
  const tt = laTrangThai(TT_HO_SO, sp.tt) ? sp.tt : "";
  const q = (sp.q ?? "").slice(0, 80);
  const trang = trangSo(sp.trang);
  let du;
  try {
    du = await Promise.all([
      dsViTri(),
      tab === "ho-so" ? dsHoSo("", tt, q, trang) : Promise.resolve({ ds: [], tong: 0, trang: 1 }),
      lichPhongVan(tab === "lich" ? trang : 1),
      demHoSo(),
    ]);
  } catch (e) {
    return <LoiKetNoi muc="Tuyển dụng" chiTiet={loiCua(e)} />;
  }
  const [vt, kqHs, kqLich, demHs] = du;
  const homNay = Date.now();
  const conNgay = (iso: string) => Math.ceil((new Date(iso).getTime() - homNay) / NGAY);
  const dem = (t: string) => vt.filter((v) => v.trangThai === t).length;
  const tabs = [
    { khoa: "dang-tuyen", ten: "Đang tuyển", so: dem("dang-tuyen") },
    { khoa: "tam-dung", ten: "Tạm dừng", so: dem("tam-dung") },
    { khoa: "da-dong", ten: "Đã đóng", so: dem("da-dong") },
    { khoa: "tat-ca", ten: "Tất cả vị trí", so: vt.length },
    { khoa: "ho-so", ten: "Hồ sơ ứng tuyển", so: demHs.tong },
    { khoa: "lich", ten: "Lịch phỏng vấn", so: kqLich.tong },
  ].map((t) => ({ ...t, href: lienKet({ tab: t.khoa }) }));
  const tenVt = new Map(vt.map((v) => [v._id, v.giaTri.ten]));

  // Vị trí: đọc một lần (ít dòng), tìm và phân trang ngay tại đây.
  const tuKhoa = boDau(q.trim().toLowerCase());
  const dsVt = vt
    .filter((v) => tab === "tat-ca" || v.trangThai === tab)
    .filter((v) => !tuKhoa || boDau(`${v.giaTri.ten} ${v.giaTri.phongBan} ${v.giaTri.diaDiem}`.toLowerCase()).includes(tuKhoa));
  const trangVt = Math.min(trang, Math.max(1, Math.ceil(dsVt.length / MOI_TRANG)));
  const batDauVt = (trangVt - 1) * MOI_TRANG;

  const nutThem = (
    <Link href="/tuyen-dung/moi" className={NUT_CHINH}>
      <BieuTuong ten="plus" />
      Thêm vị trí
    </Link>
  );

  return (
    <>
      <DauTrang muc="Tuyển dụng" tieuDe="Tuyển dụng" dem={`${vt.length} vị trí`} />
      <ThanTrang>
        <TabDem ds={tabs} dangChon={tab} nhan="Mục tuyển dụng" />

        {tab === "ho-so" ? (
          <>
            <ThanhCongCu phai={nutThem}>
              <OTimCongCu giaTri={q} goiY="Tìm tên, mã hồ sơ" giu={{ tab: "ho-so", tt }} />
              <VienLoc
                dangChon={tt}
                ds={[
                  { khoa: "", ten: "Tất cả", so: demHs.tong },
                  ...Object.entries(TT_HO_SO).map(([khoa, x]) => ({
                    khoa,
                    ten: x.ten,
                    so: khoa === "moi" ? demHs.moi : khoa === "phong-van" ? demHs.phongVan : undefined,
                  })),
                ].map((x) => ({ ...x, href: lienKet({ tab: "ho-so", tt: x.khoa, q }) }))}
              />
            </ThanhCongCu>
            <TheBang
              chan={
                <ChanBang tong={kqHs.tong} trang={kqHs.trang} moiTrang={MOI_TRANG} donVi="hồ sơ" href={(t) => lienKet({ tab: "ho-so", tt, q, trang: String(t) })} />
              }
            >
              <BangHoSo
                ds={kqHs.ds}
                tenViTri={tenVt}
                batDau={(kqHs.trang - 1) * MOI_TRANG + 1}
                trong={q || tt ? "Không có hồ sơ khớp bộ lọc." : "Chưa có hồ sơ. Ứng viên nộp ở trang Tuyển dụng trên web thì hiện ở đây."}
              />
            </TheBang>
          </>
        ) : tab === "lich" ? (
          <>
            <ThanhCongCu phai={nutThem}>
              <p className="text-sm text-ink-2">Hồ sơ đang ở trạng thái “Hẹn phỏng vấn”, buổi sớm xếp trước.</p>
            </ThanhCongCu>
            <TheBang chan={<ChanBang tong={kqLich.tong} trang={kqLich.trang} moiTrang={MOI_TRANG} donVi="lịch hẹn" href={(t) => lienKet({ tab: "lich", trang: String(t) })} />}>
              <Bang cot={["STT", "Ngày", "Giờ", "Ứng viên", "Vị trí", "Người phỏng vấn", "Địa điểm"]} trong={kqLich.ds.length ? undefined : "Chưa có lịch phỏng vấn."}>
                {kqLich.ds.map((h, i) => (
                  <tr key={h._id} className={`relative ${DONG}`}>
                    <td className={`${TD} w-12 text-ink-3 tabular-nums`}>{(kqLich.trang - 1) * MOI_TRANG + i + 1}</td>
                    <td className={`${TD} font-medium whitespace-nowrap text-ink tabular-nums`}>{ngayPhongVan(h.phongVan?.ngay ?? "")}</td>
                    <td className={`${TD} whitespace-nowrap text-ink tabular-nums`}>{h.phongVan?.gio}</td>
                    <td className={TD}>
                      <Link href={`/tuyen-dung/ho-so/${h._id}`} className="font-medium text-ink after:absolute after:inset-0 hover:text-brand-chu">
                        {h.hoTen}
                      </Link>
                    </td>
                    <td className={`${TD} text-ink-2`}>{tenVt.get(h.viTri) ?? "Hồ sơ chung"}</td>
                    <td className={`${TD} text-ink-2`}>{h.phongVan?.nguoi.join(", ")}</td>
                    <td className={`${TD} text-ink-2`}>{h.phongVan?.diaDiem}</td>
                  </tr>
                ))}
              </Bang>
            </TheBang>
          </>
        ) : (
          <>
            <ThanhCongCu phai={nutThem}>
              <OTimCongCu giaTri={q} goiY="Tìm vị trí, ngành nghề, nơi làm" giu={{ tab: tab === "dang-tuyen" ? "" : tab }} />
            </ThanhCongCu>
            <TheBang chan={<ChanBang tong={dsVt.length} trang={trangVt} moiTrang={MOI_TRANG} donVi="vị trí" href={(t) => lienKet({ tab, q, trang: String(t) })} />}>
              <Bang
                cot={["STT", "Vị trí", "Nơi làm việc", "Hình thức", "Cần tuyển", "Hạn nộp", "Hồ sơ", "Trạng thái"]}
                canPhai={[4]}
                trong={dsVt.length ? undefined : q ? "Không có vị trí khớp từ khoá." : "Không có vị trí nào ở mục này."}
              >
                {dsVt.slice(batDauVt, batDauVt + MOI_TRANG).map((v, i) => {
                  const n = conNgay(v.giaTri.hanNop);
                  const mo = v.trangThai !== "da-dong";
                  return (
                    <tr key={v._id} className={`relative ${DONG}`}>
                      <td className={`${TD} w-12 text-ink-3 tabular-nums`}>{batDauVt + i + 1}</td>
                      <td className={TD}>
                        <Link href={`/tuyen-dung/${v._id}`} className="font-medium text-ink after:absolute after:inset-0 hover:text-brand-chu">
                          {v.giaTri.ten}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
                          {v.giaTri.phongBan ? <span>{v.giaTri.phongBan}</span> : null}
                          {v.giaTri.tuyenGap ? <VienCham chu="Tuyển gấp" mau="loi" /> : null}
                          {v.giaTri.khongIndex ? <VienCham chu="Ẩn Google" mau="warn" /> : null}
                        </div>
                      </td>
                      <td className={`${TD} text-ink-2`}>{v.giaTri.diaDiem}</td>
                      <td className={`${TD} whitespace-nowrap text-ink-2`}>{HINH_THUC[v.giaTri.hinhThuc]}</td>
                      <td className={`${TD} text-right whitespace-nowrap text-ink tabular-nums`}>{v.soLuong} người</td>
                      <td className={`${TD} whitespace-nowrap tabular-nums`}>
                        <span className={!mo ? "text-ink-3" : n < 0 ? "text-loi" : n <= 7 ? "text-warn" : "text-ink"}>{ngayNgan(v.giaTri.hanNop)}</span>
                        {mo && n < 0 ? <span className="block text-xs text-loi">Đã quá hạn</span> : mo && n <= 7 ? <span className="block text-xs text-warn">Còn {n} ngày</span> : null}
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>
                        <b className="font-semibold text-ink tabular-nums">{v.hoSo.tong}</b> <span className="text-ink-2">hồ sơ</span>
                        {v.hoSo.moi ? <span className="ml-1.5 rounded-full bg-brand-nhat px-1.5 py-0.5 text-[0.6875rem] font-semibold text-brand-chu">{v.hoSo.moi} mới</span> : null}
                      </td>
                      <td className={TD}>
                        <NhanTrangThai nhan={TT_VI_TRI[v.trangThai]} />
                      </td>
                    </tr>
                  );
                })}
              </Bang>
            </TheBang>
          </>
        )}
      </ThanTrang>
    </>
  );
}
