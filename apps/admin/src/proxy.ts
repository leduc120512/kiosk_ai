import { NextResponse, type NextRequest } from "next/server";

const COOKIE_PHIEN = "kiosk_qt_phien";

/**
 * Cửa vào trang quản trị: chưa có phiên thì về trang đăng nhập. Kiểm thật (chữ ký, hạn, quyền) nằm ở backend:
 * mọi lời gọi API gửi kèm token, sai hay hết hạn thì backend trả 401 và trang tự về đăng nhập.
 */
export function proxy(request: NextRequest) {
  const duong = request.nextUrl.pathname;
  if (duong === "/dang-nhap") return NextResponse.next();
  if (!request.cookies.get(COOKIE_PHIEN)?.value) {
    // nextUrl giữ sẵn /quan-tri, chỉ đổi phần sau.
    const ve = request.nextUrl.clone();
    ve.pathname = "/dang-nhap";
    ve.search = "";
    return NextResponse.redirect(ve);
  }
  return NextResponse.next();
}

export const config = {
  // Mọi đường dẫn trừ tệp tĩnh của Next.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
