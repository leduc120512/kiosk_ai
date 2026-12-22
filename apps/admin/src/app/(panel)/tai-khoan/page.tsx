import { Bang, ChanBang, TheBang, TieuDeThe } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { toi } from "@/features/auth/queries";
import { dsTaiKhoan } from "@/features/accounts/queries";
import { HangTaiKhoan } from "@/features/accounts/components/HangTaiKhoan";
import { NutThemTaiKhoan } from "@/features/accounts/components/NutThemTaiKhoan";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";

export const metadata = { title: "Tài khoản" };
export const dynamic = "force-dynamic";

/** Tài khoản đăng nhập trang quản trị: thêm, sửa họ tên, đặt lại mật khẩu, khoá, xoá. */
export default async function TrangTaiKhoan({ searchParams }: { searchParams: Promise<{ trang?: string }> }) {
  let kq: Awaited<ReturnType<typeof dsTaiKhoan>>;
  let toiId = "";
  try {
    [kq, { id: toiId }] = await Promise.all([dsTaiKhoan(trangSo((await searchParams).trang)), toi()]);
  } catch (e) {
    return <LoiKetNoi muc="Tài khoản" chiTiet={loiCua(e)} />;
  }
  return (
    <>
      <DauTrang muc="Tài khoản" tieuDe="Tài khoản" dem={`${kq.tong} tài khoản`} />
      <ThanTrang>
        <TheBang
          dau={
            <>
              <TieuDeThe ten="Người vào được trang quản trị" mo="Mọi tài khoản đều có toàn quyền quản trị website." />
              <NutThemTaiKhoan />
            </>
          }
          chan={<ChanBang tong={kq.tong} trang={kq.trang} moiTrang={MOI_TRANG} donVi="tài khoản" href={(t) => (t > 1 ? `/tai-khoan?trang=${t}` : "/tai-khoan")} />}
        >
          <Bang cot={["Người dùng", "Trạng thái", "Đăng nhập gần nhất", "Tạo lúc", "Thao tác"]} canPhai={[4]} anMobile={[1, 2, 3]} trong={!kq.ds.length ? "Chưa có tài khoản." : undefined}>
            {kq.ds.map((tk) => (
              <HangTaiKhoan key={tk.id} tk={tk} laToi={tk.id === toiId} />
            ))}
          </Bang>
        </TheBang>
      </ThanTrang>
    </>
  );
}
