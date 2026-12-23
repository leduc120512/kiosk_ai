import type { FastifyInstance } from "fastify";
import websiteAnhRoutes from "./website-anh/website-anh.route.js";
import websiteAuthRoutes from "./website-auth/website-auth.route.js";
import websiteTaiKhoanRoutes from "./website-auth/website-tai-khoan.route.js";
import websiteBaiVietRoutes from "./website-bai-viet/website-bai-viet.route.js";
import websiteBanGhiRoutes from "./website-ban-ghi/website-ban-ghi.route.js";
import websiteCongDocRoutes from "./website-cong-doc/website-cong-doc.route.js";
import websiteCongGuiRoutes from "./website-cong-gui/website-cong-gui.route.js";
import websiteKhachRoutes from "./website-khach/website-khach.route.js";
import websiteNapDuLieuRoutes from "./website-nap-du-lieu/website-nap-du-lieu.route.js";
import websiteNoiDungRoutes from "./website-noi-dung/website-noi-dung.route.js";
import websitePhongBanRoutes from "./website-phong-ban/website-phong-ban.route.js";
import websiteTongQuanRoutes from "./website-tong-quan/website-tong-quan.route.js";
import websiteTuyenDungRoutes from "./website-tuyen-dung/website-tuyen-dung.route.js";
import websiteVideoRoutes from "./website-video/website-video.route.js";

/** Các module của backend. Thêm module mới thì khai ở đây (mỗi module một thư mục modules/website-<tên>). */
export const MODULES: ((app: FastifyInstance) => Promise<void>)[] = [
  websiteAuthRoutes,
  websiteTaiKhoanRoutes,
  websiteCongGuiRoutes,
  websiteCongDocRoutes,
  websiteTongQuanRoutes,
  websiteNoiDungRoutes,
  websiteBanGhiRoutes,
  websiteNapDuLieuRoutes,
  websiteKhachRoutes,
  websiteTuyenDungRoutes,
  websitePhongBanRoutes,
  websiteBaiVietRoutes,
  websiteAnhRoutes,
  websiteVideoRoutes,
];
