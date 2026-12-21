import { Bang, ChanBang, TheBang } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { toi } from "@/features/auth/queries";
import { dsTaiKhoan } from "@/features/accounts/queries";
import { FormTaoTaiKhoan } from "@/features/accounts/components/FormTaoTaiKhoan";
import { HangTaiKhoan } from "@/features/accounts/components/HangTaiKhoan";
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
      <DauTrang muc="Cài đặt" hrefMuc="/thong-tin" tieuDe="Tài khoản" dem={`${kq.tong} tài khoản`} />
      <ThanTrang>
        <div className="space-y-6">
          <TheBang
            chan={
              <ChanBang
                tong={kq.tong}
                trang={kq.trang}
                moiTrang={MOI_TRANG}
                donVi="tài khoản"
                href={(t) => (t > 1 ? `/tai-khoan?trang=${t}` : "/tai-khoan")}
                them={<span className="text-xs text-ink-3">· Mọi tài khoản đều có toàn quyền quản trị website</span>}
              />
            }
          >
            <Bang cot={["Người dùng", "Trạng thái", "Đăng nhập gần nhất", "Tạo lúc", ""]} trong={!kq.ds.length ? "Chưa có tài khoản." : undefined}>
              {kq.ds.map((tk) => (
                <HangTaiKhoan key={tk.id} tk={tk} laToi={tk.id === toiId} />
              ))}
            </Bang>
          </TheBang>
          <FormTaoTaiKhoan />
        </div>
      </ThanTrang>
    </>
  );
}
