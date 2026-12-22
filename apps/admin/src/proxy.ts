import { NextResponse, type NextRequest } from "next/server";

const COOKIE_PHIEN = "kiosk_qt_phien";
const COOKIE_DAU = "kiosk_qt_co";

/**
 * Cửa vào trang quản trị: chưa có phiên thì về /dang-nhap (trang này chuyển sang hộp đăng nhập ở trang chủ web, kèm đường đang mở
 * để đăng nhập xong quay lại). Kiểm thật (chữ ký, hạn, quyền) nằm ở backend: mọi lời gọi API gửi kèm token, sai hay hết hạn thì
 * backend trả 401 và trang tự về đăng nhập. /phien là chỗ hộp đăng nhập gửi tới, chưa có cookie là đương nhiên.
 */
export function proxy(request: NextRequest) {
  const duong = request.nextUrl.pathname;
  if (duong === "/dang-nhap" || duong === "/phien") return NextResponse.next();
  if (!request.cookies.get(COOKIE_PHIEN)?.value) {
    // nextUrl giữ sẵn /quan-tri, chỉ đổi phần sau.
    const dich = request.nextUrl.clone();
    dich.pathname = "/dang-nhap";
    dich.search = "";
    if (duong !== "/") dich.searchParams.set("ve", `${request.nextUrl.basePath}${duong}${request.nextUrl.search}`);
    return NextResponse.redirect(dich);
  }
  const res = NextResponse.next();
  // Phiên mở từ trước khi có dấu (hoặc dấu bị xoá): đặt lại để header web hiện nút Quản trị.
  if (!request.cookies.has(COOKIE_DAU)) res.cookies.set(COOKIE_DAU, "1", { sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
  return res;
}

export const config = {
  // Mọi đường dẫn trừ tệp tĩnh của Next.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
