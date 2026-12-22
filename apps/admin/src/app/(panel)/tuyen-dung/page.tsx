import Link from "next/link";
import { boDau, homNayVn } from "@kiosk-ai/shared/utils";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { Bang, ChanBang, COT_PHU, DONG, OTimCongCu, TabDem, TD, TheBang, ThanhCongCu, TieuDeThe, VienLoc } from "@/components/layout/Bang";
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
const TAB = ["dang-tuyen", "qua-han", "tam-dung", "da-dong", "tat-ca", "ho-so", "lich"] as const;
type Tab = (typeof TAB)[number];
const laTab = (x: string | undefined): x is Tab => TAB.some((t) => t === x);

/** Link trong trang Tuyển dụng, bỏ tham số rỗng (tab mặc định "dang-tuyen" không ghi). */
const lienKet = (p: Record<string, string>) => {
  const s = new URLSearchParams(Object.entries(p).filter(([k, v]) => v && !(k === "tab" && v === "dang-tuyen"))).toString();
  return s ? `/tuyen-dung?${s}` : "/tuyen-dung";
};

/*
 * Ba tab theo việc: Vị trí tuyển dụng, Hồ sơ ứng tuyển, Lịch phỏng vấn (trùng mục con ở thanh bên).
 * Trạng thái là viên lọc ở đầu thẻ bảng, cùng kiểu với màn Yêu cầu tư vấn. Tab Vị trí mặc định lọc "Đang tuyển".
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
  // "Đang tuyển" chỉ tính tin còn hạn (đúng như web đang hiện); tin quá hạn đứng riêng một nhóm.
  const ngayNay = homNayVn();
  const nhomCua = (v: (typeof vt)[number]) => (v.trangThai === "dang-tuyen" && v.giaTri.hanNop.slice(0, 10) < ngayNay ? "qua-han" : v.trangThai);
  const dem = (t: string) => vt.filter((v) => nhomCua(v) === t).length;
  const nhom = tab === "ho-so" || tab === "lich" ? tab : "vi-tri";
  const tabs = [
    { khoa: "vi-tri", ten: "Vị trí tuyển dụng", so: vt.length, href: "/tuyen-dung" },
    { khoa: "ho-so", ten: "Hồ sơ ứng tuyển", so: demHs.tong, href: lienKet({ tab: "ho-so" }) },
    { khoa: "lich", ten: "Lịch phỏng vấn", so: kqLich.tong, href: lienKet({ tab: "lich" }) },
  ];
  const dau = {
    "vi-tri": { tieuDe: "Vị trí tuyển dụng", dem: `${dem("dang-tuyen")} đang tuyển` },
    "ho-so": { tieuDe: "Hồ sơ ứng tuyển", dem: `${demHs.tong} hồ sơ` },
    lich: { tieuDe: "Lịch phỏng vấn", dem: `${kqLich.tong} lịch hẹn` },
  }[nhom];
  const tenVt = new Map(vt.map((v) => [v._id, v.giaTri.ten]));

  // Vị trí: đọc một lần (ít dòng), tìm và phân trang ngay tại đây.
  const tuKhoa = boDau(q.trim().toLowerCase());
  const dsVt = vt
    .filter((v) => tab === "tat-ca" || nhomCua(v) === tab)
    .filter((v) => !tuKhoa || boDau(`${v.giaTri.ten} ${v.giaTri.phongBan} ${v.giaTri.diaDiem}`.toLowerCase()).includes(tuKhoa));
  const trangVt = Math.min(trang, Math.max(1, Math.ceil(dsVt.length / MOI_TRANG)));
  const batDauVt = (trangVt - 1) * MOI_TRANG;

  return (
    <>
      <DauTrang muc="Tuyển dụng" tieuDe={dau.tieuDe} dem={dau.dem} />
      <ThanTrang>
        <TabDem ds={tabs} dangChon={nhom} nhan="Mục tuyển dụng" />

        {tab === "ho-so" ? (
          <>
            <ThanhCongCu>
              <OTimCongCu giaTri={q} goiY="Tìm tên, mã hồ sơ" giu={{ tab: "ho-so", tt }} />
            </ThanhCongCu>
            <TheBang
              dau={
                <VienLoc
                  dangChon={tt}
                  ds={[
                    { khoa: "", ten: "Tất cả" },
                    ...Object.entries(TT_HO_SO).map(([khoa, x]) => ({ khoa, ten: x.ten, so: khoa === "moi" ? demHs.moi : khoa === "phong-van" ? demHs.phongVan : undefined })),
                  ].map((x) => ({ ...x, href: lienKet({ tab: "ho-so", tt: x.khoa, q }) }))}
                />
              }
              chan={<ChanBang tong={kqHs.tong} trang={kqHs.trang} moiTrang={MOI_TRANG} donVi="hồ sơ" href={(t) => lienKet({ tab: "ho-so", tt, q, trang: String(t) })} />}
            >
              <BangHoSo
                ds={kqHs.ds}
                tenViTri={tenVt}
                trong={q || tt ? "Không có hồ sơ khớp bộ lọc." : "Chưa có hồ sơ. Ứng viên nộp ở trang Tuyển dụng trên web thì hiện ở đây."}
              />
            </TheBang>
          </>
        ) : tab === "lich" ? (
          <TheBang
            dau={<TieuDeThe ten="Buổi phỏng vấn đã hẹn" mo="Hồ sơ đang ở trạng thái “Hẹn phỏng vấn”, buổi sớm xếp trước." />}
            chan={<ChanBang tong={kqLich.tong} trang={kqLich.trang} moiTrang={MOI_TRANG} donVi="lịch hẹn" href={(t) => lienKet({ tab: "lich", trang: String(t) })} />}
          >
            <Bang cot={["Thời gian", "Ứng viên", "Vị trí", "Người phỏng vấn", "Địa điểm"]} anMobile={[2, 3, 4]} trong={kqLich.ds.length ? undefined : "Chưa có lịch phỏng vấn. Mở một hồ sơ, chọn “Hẹn phỏng vấn” để đặt lịch."}>
              {kqLich.ds.map((h) => {
                const viTri = tenVt.get(h.viTri) ?? "Hồ sơ chung";
                return (
                  <tr key={h._id} className={`relative ${DONG}`}>
                    <td className={`${TD} whitespace-nowrap text-ink tabular-nums`}>
                      <span className="block font-medium">{ngayPhongVan(h.phongVan?.ngay ?? "")}</span>
                      <span className="block text-xs text-ink-2">{h.phongVan?.gio}</span>
                    </td>
                    <td className={TD}>
                      <Link href={`/tuyen-dung/ho-so/${h._id}`} className="font-medium text-ink after:absolute after:inset-0 hover:text-brand-chu">
                        {h.hoTen}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-2 sm:hidden">
                        {viTri}
                        {h.phongVan?.diaDiem ? ` · ${h.phongVan.diaDiem}` : ""}
                      </p>
                    </td>
                    <td className={`${TD} ${COT_PHU} text-ink-2`}>{viTri}</td>
                    <td className={`${TD} ${COT_PHU} text-ink-2`}>{h.phongVan?.nguoi.join(", ") || <span className="text-ink-3">Chưa chọn</span>}</td>
                    <td className={`${TD} ${COT_PHU} break-words text-ink-2`}>{h.phongVan?.diaDiem || <span className="text-ink-3">Chưa ghi</span>}</td>
                  </tr>
                );
              })}
            </Bang>
          </TheBang>
        ) : (
          <>
            <ThanhCongCu
              phai={
                <Link href="/tuyen-dung/moi" className={NUT_CHINH}>
                  <BieuTuong ten="plus" />
                  Thêm vị trí
                </Link>
              }
            >
              <OTimCongCu giaTri={q} goiY="Tìm vị trí, ngành nghề, nơi làm" giu={{ tab: tab === "dang-tuyen" ? "" : tab }} />
            </ThanhCongCu>
            <TheBang
              dau={
                <VienLoc
                  dangChon={tab}
                  ds={[...Object.entries(TT_VI_TRI).flatMap(([khoa, x]) => [{ khoa, ten: x.ten, so: dem(khoa) }, ...(khoa === "dang-tuyen" ? [{ khoa: "qua-han", ten: "Quá hạn nộp", so: dem("qua-han") }] : [])]), { khoa: "tat-ca", ten: "Tất cả", so: vt.length }].map((x) => ({ ...x, href: lienKet({ tab: x.khoa, q }) }))}
                />
              }
              chan={<ChanBang tong={dsVt.length} trang={trangVt} moiTrang={MOI_TRANG} donVi="vị trí" href={(t) => lienKet({ tab, q, trang: String(t) })} />}
            >
              <Bang
                cot={["Vị trí", "Nơi làm việc", "Hình thức", "Cần tuyển", "Hạn nộp", "Hồ sơ", "Trạng thái"]}
                canPhai={[3]}
                anMobile={[1, 2, 3, 4, 6]}
                trong={dsVt.length ? undefined : q ? "Không có vị trí khớp từ khoá." : tab === "dang-tuyen" ? "Chưa có vị trí nào đang tuyển." : "Không có vị trí nào ở mục này."}
              >
                {dsVt.slice(batDauVt, batDauVt + MOI_TRANG).map((v) => {
                  const n = conNgay(v.giaTri.hanNop);
                  const mo = v.trangThai !== "da-dong";
                  const quaHan = nhomCua(v) === "qua-han";
                  return (
                    <tr key={v._id} className={`relative ${DONG}`}>
                      <td className={TD}>
                        <Link href={`/tuyen-dung/${v._id}`} className="font-medium text-ink after:absolute after:inset-0 hover:text-brand-chu">
                          {v.giaTri.ten}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
                          {v.giaTri.phongBan ? <span>{v.giaTri.phongBan}</span> : null}
                          {v.giaTri.tuyenGap ? <VienCham chu="Tuyển gấp" mau="loi" /> : null}
                          {v.giaTri.khongIndex ? <VienCham chu="Ẩn Google" mau="warn" /> : null}
                        </div>
                        <p className="mt-1 text-xs text-ink-2 sm:hidden">
                          {v.giaTri.diaDiem} · Hạn <span className={mo && n < 0 ? "text-loi" : ""}>{ngayNgan(v.giaTri.hanNop)}</span>
                        </p>
                      </td>
                      <td className={`${TD} ${COT_PHU} text-ink-2`}>{v.giaTri.diaDiem}</td>
                      <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2`}>{HINH_THUC[v.giaTri.hinhThuc]}</td>
                      <td className={`${TD} ${COT_PHU} text-right whitespace-nowrap text-ink tabular-nums`}>{v.soLuong} người</td>
                      <td className={`${TD} ${COT_PHU} whitespace-nowrap tabular-nums`}>
                        <span className={!mo ? "text-ink-3" : n < 0 ? "text-loi" : n <= 7 ? "text-warn" : "text-ink"}>{ngayNgan(v.giaTri.hanNop)}</span>
                        {mo && n < 0 ? <span className="block text-xs text-loi">Đã quá hạn</span> : mo && n <= 7 ? <span className="block text-xs text-warn">Còn {n} ngày</span> : null}
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>
                        <b className="font-semibold text-ink tabular-nums">{v.hoSo.tong}</b> <span className="text-ink-2">hồ sơ</span>
                        {v.hoSo.moi ? <span className="ml-1.5 rounded-full bg-brand-nhat px-1.5 py-0.5 text-[0.6875rem] font-semibold text-brand-chu">{v.hoSo.moi} mới</span> : null}
                      </td>
                      <td className={`${TD} ${COT_PHU}`}>
                        <NhanTrangThai nhan={quaHan ? { ...TT_VI_TRI["tam-dung"], ten: "Quá hạn nộp" } : TT_VI_TRI[v.trangThai]} />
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
