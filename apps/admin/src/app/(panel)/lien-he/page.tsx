import Link from "@/components/common/Link";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { HopChongSpam } from "@/features/contacts/components/HopChongSpam";
import { NutChepEmail, NutHuyNhanTin } from "@/features/contacts/components/NutNhanTin";
import { Bang, ChanBang, COT_PHU, DONG, OTimCongCu, TabDem, TD, TheBang, ThanhCongCu, TieuDeThe, VienLoc } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { demChanSpam, demLienHe, dsNhanTin, dsYeuCau } from "@/features/contacts/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { laTrangThai, NGUON_YEU_CAU, TT_NHAN_TIN, TT_YEU_CAU } from "@/lib/trang-thai";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";

export const metadata = { title: "Liên hệ" };
export const dynamic = "force-dynamic";

type Tham = Promise<{ tab?: string; tt?: string; q?: string; trang?: string }>;

/*
 * Danh sách theo màn Đề xuất của ERP Long Đỗ: tab có số, hàng công cụ (tìm, lọc trạng thái, chống spam),
 * một thẻ bảng rộng hết, chân thẻ "Hiển thị N ..." và nút số trang. Số đếm nằm ở tiêu đề, tab, chân thẻ
 * (không còn hàng thẻ số liệu lớn).
 */
export default async function KhachLienHe({ searchParams }: { searchParams: Tham }) {
  const sp = await searchParams;
  const tab = sp.tab === "nhan-tin" ? "nhan-tin" : "yeu-cau";
  const tt = laTrangThai(TT_YEU_CAU, sp.tt) ? sp.tt : "";
  const q = (sp.q ?? "").slice(0, 80);
  let du;
  try {
    du = await Promise.all([demLienHe(), tab === "yeu-cau" ? dsYeuCau(tt, q, trangSo(sp.trang)) : Promise.resolve({ ds: [], tong: 0, trang: 1 }), tab === "nhan-tin" ? dsNhanTin(trangSo(sp.trang)) : Promise.resolve({ ds: [], tong: 0, trang: 1 }), demChanSpam(7)]);
  } catch (e) {
    return <LoiKetNoi muc="Liên hệ" chiTiet={loiCua(e)} />;
  }
  const [dem, kqYc, kqNt, chan] = du;
  const nt = kqNt.ds;
  const yc = kqYc.ds;
  const hrefYc = (x: { tt?: string; trang?: number }) => {
    const p = new URLSearchParams();
    if (x.tt) p.set("tt", x.tt);
    if (q) p.set("q", q);
    if (x.trang && x.trang > 1) p.set("trang", String(x.trang));
    const s = p.toString();
    return s ? `/lien-he?${s}` : "/lien-he";
  };

  return (
    <>
      <DauTrang muc="Liên hệ" tieuDe={tab === "nhan-tin" ? "Đăng ký nhận tin" : "Yêu cầu tư vấn"} dem={tab === "nhan-tin" ? `${dem.dangNhan} email đang nhận` : `${dem.tong} yêu cầu`} />
      <ThanTrang>
        <TabDem
          nhan="Loại liên hệ"
          dangChon={tab}
          ds={[
            { khoa: "yeu-cau", ten: "Yêu cầu tư vấn", so: dem.tong, href: "/lien-he" },
            { khoa: "nhan-tin", ten: "Đăng ký nhận tin", so: dem.dangNhan, href: "/lien-he?tab=nhan-tin" },
          ]}
        />
        {tab === "yeu-cau" ? (
          <>
            <ThanhCongCu phai={<HopChongSpam chan={chan} />}>
              <OTimCongCu giaTri={q} goiY="Tìm tên, số điện thoại, mã yêu cầu" giu={{ tt }} />
            </ThanhCongCu>
            <TheBang
              dau={
                <VienLoc
                  dangChon={tt}
                  ds={[
                    { khoa: "", ten: "Tất cả", so: dem.tong, href: hrefYc({}) },
                    ...Object.entries(TT_YEU_CAU).map(([khoa, x]) => ({ khoa, ten: x.ten, so: dem.theoTrangThai[khoa] ?? 0, href: hrefYc({ tt: khoa }) })),
                  ]}
                />
              }
              chan={
                <ChanBang
                  tong={kqYc.tong}
                  trang={kqYc.trang}
                  moiTrang={MOI_TRANG}
                  donVi="yêu cầu"
                  href={(t) => hrefYc({ tt, trang: t })}
                  them={
                    <span className="text-xs text-ink-3">· Số điện thoại đã che, mở yêu cầu rồi bấm “Hiện số” để xem đủ</span>
                  }
                />
              }
            >
              <Bang
                cot={["Khách", "Số điện thoại", "Cần tư vấn", "Nguồn", "Phụ trách", "Gửi lúc", "Trạng thái"]}
                anMobile={[1, 2, 3, 4, 5]}
                trong={!yc.length ? (dem.tong ? "Không có yêu cầu phù hợp." : "Chưa có yêu cầu nào. Khách gửi form, popup, để số qua trợ lý trên web thì hiện ở đây.") : undefined}
              >
                {yc.map((y) => (
                  <tr key={y._id} className={`relative ${DONG}`}>
                    <td className={TD}>
                      <Link href={`/lien-he/${y._id}`} className={`text-ink after:absolute after:inset-0 hover:text-brand-chu ${y.trangThai === "moi" ? "font-semibold" : "font-medium"}`}>
                        {y.hoTen}
                      </Link>
                      <p className="text-xs text-ink-3">
                        <span className="tabular-nums">{y._id}</span>
                        {y.congTy ? ` · ${y.congTy}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-ink-2 sm:hidden">
                        {y.nhuCau} · <span className="tabular-nums">{ngayGio(y.luc)}</span>
                      </p>
                    </td>
                    <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink tabular-nums`}>{y.soDienThoai}</td>
                    <td className={`${TD} ${COT_PHU} text-ink`}>{y.nhuCau}</td>
                    <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2`}>{NGUON_YEU_CAU[y.nguon]}</td>
                    <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2`}>{y.phuTrach || <span className="text-ink-3">Chưa giao</span>}</td>
                    <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2 tabular-nums`}>{ngayGio(y.luc)}</td>
                    <td className={TD}>
                      <NhanTrangThai nhan={TT_YEU_CAU[y.trangThai]} />
                    </td>
                  </tr>
                ))}
              </Bang>
            </TheBang>
          </>
        ) : (
          <>
            <TheBang
              dau={
                <>
                  <TieuDeThe ten="Người đăng ký nhận tin" mo="Khách tự để email trên web. Sao chép danh sách rồi dán vào ô BCC khi gửi bản tin." />
                  <NutChepEmail so={dem.dangNhan} />
                </>
              }
              chan={
                <ChanBang
                  tong={kqNt.tong}
                  trang={kqNt.trang}
                  moiTrang={MOI_TRANG}
                  donVi="email"
                  href={(t) => `/lien-he?tab=nhan-tin&trang=${t}`}
                />
              }
            >
              <Bang cot={["Email", "Đăng ký ở", "Lúc đăng ký", "Trạng thái", "Thao tác"]} canPhai={[4]} anMobile={[1, 2, 3]} trong={!nt.length ? "Chưa có ai đăng ký nhận tin." : undefined}>
                {nt.map((n) => (
                  <tr key={n._id} className={DONG}>
                    <td className={`${TD} font-medium break-all text-ink`}>
                      {n._id}
                      <span className="mt-1 flex items-center gap-2 text-xs font-normal text-ink-3 sm:hidden">
                        <NhanTrangThai nhan={TT_NHAN_TIN[n.trangThai]} />
                        <span className="tabular-nums">{ngayGio(n.luc)}</span>
                      </span>
                    </td>
                    <td className={`${TD} ${COT_PHU} text-ink-2`}>{n.nguon}</td>
                    <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2 tabular-nums`}>{ngayGio(n.luc)}</td>
                    <td className={`${TD} ${COT_PHU}`}>
                      <NhanTrangThai nhan={TT_NHAN_TIN[n.trangThai]} />
                      {n.huyLuc ? <p className="mt-1 text-xs text-ink-3">Huỷ lúc {ngayGio(n.huyLuc)}</p> : null}
                    </td>
                    <td className={`${TD} text-right`}>{n.trangThai !== "da-huy" ? <NutHuyNhanTin email={n._id} /> : null}</td>
                  </tr>
                ))}
              </Bang>
            </TheBang>
          </>
        )}
      </ThanTrang>
    </>
  );
}
