/*
 * Kê chữ và ảnh của web Kiosk AI, ghi ra apps/api/data (backend nạp vào MongoDB bằng db:seed, không đọc thư mục web lúc chạy):
 * - data/noi-dung-web.json: mọi chữ bọc chu()/chuNoi() theo trang > section > ô chữ.
 * - data/anh-web.json: ảnh giao diện trong apps/web/public/images (cỡ, dung lượng), ảnh nào code dùng thẳng và ở trang nào.
 * Chạy lại khi chữ hay ảnh trong code đổi:  pnpm --filter @kiosk-ai/api ke-web  rồi  db:seed.
 *
 * Chỉ quét chữ viết thẳng trong code. Danh sách lặp (tính năng, gói giá...) và câu trả lời trợ lý lấy thẳng từ dữ liệu gốc
 * lúc nạp vào MongoDB (modules/website-nap-du-lieu), không ghi ở đây.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kichThuocWebp } from "../src/modules/website-chung/webp.js";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..").split(path.sep).join("/");
const GOC = `${REPO}/apps/web/src`;
const APP = `${GOC}/app/(site)`;
const RA_CHU = `${REPO}/apps/api/data/noi-dung-web.json`;
const RA_ANH = `${REPO}/apps/api/data/anh-web.json`;

type Cap = [string, string];

/** Tên dễ hiểu của section (component) trên web. */
const TEN_SECTION: Record<string, Cap> = {
  KhoiHero: ["Banner đầu trang", "Phần đầu tiên khách thấy: tiêu đề lớn, nút, dải chọn ngành của demo"],
  KhoiTinhNang: ["Tính năng", "Lưới 6 thẻ tính năng ngay dưới banner"],
  KhoiGiaiPhap: ["Xem AI làm việc (demo)", "Ba hoạt cảnh minh hoạ trợ lý, kiosk, chứng từ"],
  KhoiCacBuoc: ["Các bước triển khai", "Ba bước có ảnh, ghim khi cuộn"],
  KhoiBangGia: ["Bảng giá", "Ba gói dịch vụ"],
  KhoiCauHoi: ["Câu hỏi thường gặp", "Danh sách hỏi đáp bấm để mở"],
  KhoiLienHe: ["Form liên hệ cuối trang", "Form để lại số điện thoại, kèm kênh liên hệ"],
  DauTrang: ["Đầu trang", "Đường dẫn và tiêu đề trang (H1)"],
  NoiDungBanner: ["Banner đầu trang", "Ảnh nền, tiêu đề trang (H1), câu dẫn, nút"],
  KhoiMoDau: ["Mở đầu", "Giới thiệu ngắn về Kiosk AI"],
  KhoiCauChuyen: ["Câu chuyện", "Các tab câu chuyện hình thành"],
  KhoiCongNghe: ["Công nghệ", "Công nghệ đang dùng"],
  KhoiUocTinh: ["Ước tính", "Công cụ ước tính thời gian, chi phí"],
  KhoiTinTuc: ["Bài viết liên quan", "Vài bài mới, tự lấy từ mục Bài viết"],
  KhoiKeuGoi: ["Kêu gọi liên hệ", "Dải cuối trang với câu kêu gọi và nút"],
  LuoiGiaiPhap: ["Danh sách giải pháp", "Lưới thẻ giải pháp, tự lấy từ mục Giải pháp"],
  OGiaiPhap: ["Ô chọn nhanh giải pháp", "Các ô ảnh nhỏ trên banner"],
  MucGiaiPhap: ["Từng giải pháp", "Mỗi giải pháp một khối: lợi ích, giới thiệu"],
  DaiBuoc: ["Các bước", "Dải các bước đánh số"],
  LuoiThe: ["Lưới thẻ", "Các thẻ có biểu tượng"],
  HinhGiaiPhap: ["Hình minh hoạ giải pháp", "Hình động minh hoạ cách giải pháp chạy"],
  HaiDanhSach: ["Phù hợp với, nhận được gì", "Hai cột danh sách"],
  KhoiViDu: ["Ví dụ thực tế", "Tình huống minh hoạ theo ngành"],
  TimBai: ["Danh sách bài viết", "Ô tìm, lọc chủ đề, thẻ bài; bài lấy từ mục Bài viết"],
  FormNhanTin: ["Đăng ký nhận tin", "Ô nhập email nhận bản tin"],
  CotTinTuc: ["Cột bên bài viết", "Mục lục, bài mới, nhận tin"],
  BiaBai: ["Ảnh bìa bài", ""],
  DongMeta: ["Dòng thông tin bài", "Chủ đề, ngày đăng, thời gian đọc"],
  KhoiViSao: ["Vì sao chọn Kiosk AI", "Lý do làm việc tại Kiosk AI"],
  TimViec: ["Danh sách vị trí", "Ô tìm, lọc, thẻ vị trí; vị trí lấy từ mục Tuyển dụng"],
  HopUngTuyen: ["Form ứng tuyển", "Hộp nộp hồ sơ"],
  NutUngTuyen: ["Nút ứng tuyển", ""],
  NutChepLink: ["Nút chép link", ""],
  NhanTuyen: ["Nhãn tuyển gấp", ""],
  TheViTri: ["Thẻ vị trí", ""],
  DsThongTin: ["Thông tin vị trí", "Lương, địa điểm, hạn nộp"],
  DauChinhSach: ["Đầu trang chính sách", "Banner, tiêu đề, ba ý chính"],
  KhungMucLuc: ["Mục lục", "Cột mục lục bên trái"],
  KhoiNoiDung: ["Nội dung chính sách", "Các mục, sửa ở mục Chính sách"],
  KhoiBaiLienQuan: ["Bài liên quan", "Cuối trang chính sách"],
  TabKetQua: ["Kết quả tìm kiếm", "Các tab kết quả"],
};

/** Section lấy nội dung từ mục khác của quản trị: chỉ hiện link. */
const MUC_KHAC: Record<string, string> = {
  LuoiGiaiPhap: "giai-phap",
  MucGiaiPhap: "giai-phap",
  OGiaiPhap: "giai-phap",
  TimBai: "bai-viet",
  KhoiTinTuc: "bai-viet",
  TimViec: "tuyen-dung",
  KhoiNoiDung: "chinh-sach",
  TheViTri: "tuyen-dung",
};

/** Danh sách lặp của trang chủ lấy từ dữ liệu gốc: khoá trong DU_LIEU_TRANG_CHU và các cột sửa được. */
const DS_DATA: Record<string, [string, string[]]> = {
  KhoiHero: ["nganhNghe", ["ten"]],
  KhoiTinhNang: ["tinhNang", ["tieuDe", "moTa", "chiTiet"]],
  KhoiCacBuoc: ["buocTrienKhai", ["tieuDe", "moTa", "moTaAnh"]],
  KhoiBangGia: ["goiDichVu", ["ten", "gia", "ghiChuGia", "moTa", "nutBam", "quyenLoi"]],
  KhoiCauHoi: ["cauHoi", ["hoi", "dap"]],
};

const NHAN_TRUONG: Record<string, string> = {
  tieuDe: "Tiêu đề",
  moTa: "Mô tả",
  chiTiet: "Câu hiện khi rê chuột",
  ten: "Tên",
  gia: "Giá",
  ghiChuGia: "Ghi chú giá",
  nutBam: "Chữ trên nút",
  quyenLoi: "Quyền lợi (mỗi dòng một ý)",
  hoi: "Câu hỏi",
  dap: "Câu trả lời",
  moTaAnh: "Mô tả ảnh (alt)",
};

/** Nhãn của ô chữ theo chỗ gọi: thẻ bao quanh, thuộc tính, khoá đối tượng. */
const NHAN: Record<string, string> = {
  TieuDeTrang: "Tiêu đề trang (H1)", TieuDeKhoi: "Tiêu đề section (H2)", h1: "Tiêu đề trang (H1)", h2: "Tiêu đề section (H2)", h3: "Tiêu đề thẻ (H3)",
  h4: "Tiêu đề nhỏ", p: "Đoạn văn", li: "Dòng danh sách", button: "Chữ trên nút", NutBam: "Chữ trên nút", NutLienKet: "Chữ trên nút",
  Link: "Chữ trên link", a: "Chữ trên link", label: "Nhãn ô nhập", small: "Chú thích nhỏ", strong: "Chữ đậm", span: "Chữ", th: "Tiêu đề cột",
  td: "Ô bảng", option: "Lựa chọn", legend: "Nhãn nhóm", figcaption: "Chú thích ảnh", dt: "Nhãn", dd: "Giá trị", div: "Chữ trên trang",
  b: "Chữ đậm", em: "Chữ nghiêng", placeholder: "Chữ gợi ý trong ô nhập", "aria-label": "Đọc cho người khiếm thị", title: "Chữ hiện khi rê chuột",
  alt: "Mô tả ảnh (alt)", tieuDe: "Tiêu đề", moTa: "Mô tả", nhan: "Nhãn", chuNoi: "Phần chữ tô màu", cauDan: "Câu dẫn", loi: "Câu báo lỗi",
  hoi: "Câu hỏi", dap: "Câu trả lời", nguon: "Nguồn trích", ten: "Tên", nhanKhoi: "Nhãn nhỏ trên tiêu đề", tieuDeTruoc: "Tiêu đề (phần trước)",
  tieuDeNhan: "Tiêu đề (phần tô màu)", tieuDeSau: "Tiêu đề (phần sau)", moTaAnh: "Mô tả ảnh (alt)", tenPhanMem: "Tên phần mềm", traLoi: "Câu trả lời",
  cauHoi: "Câu hỏi", goiY: "Câu gợi ý", noiDung: "Nội dung", chu: "Chữ", nut: "Chữ trên nút", nutBam: "Chữ trên nút", ghiChu: "Ghi chú", doan: "Đoạn văn",
};

const nhanCua = (k: string): string => NHAN[k] ?? `Chữ (${k})`;

/** Đọc tệp như Python đọc chế độ chữ: xuống dòng kiểu Windows (\r\n) và \r lẻ đổi thành \n. */
const doc = (p: string): string => readFileSync(p, "utf8").replace(/\r\n?/g, "\n");

/** Thay mọi ký tự (trừ xuống dòng) bằng dấu cách: giữ nguyên độ dài, số dòng để vị trí còn khớp tệp gốc. */
const xoaTrang = (m: string): string => m.replace(/[^\n]/g, " ");

/** Xoá chú thích nhưng giữ nguyên độ dài, số dòng. */
function boChuThich(s: string): string {
  return s
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, xoaTrang)
    .replace(/\/\*[\s\S]*?\*\//g, xoaTrang)
    .replace(/(?<![:"'`])\/\/[^\n]*/g, xoaTrang);
}

/** Chuỗi viết thẳng làm đối số đầu của chu(...) / chuNoi(...): "..." , '...' hoặc `...` không có ${}. */
const GOI_CHU = /\bchu(?:Noi)?\(\s*("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`$]*`)/g;

/** Chuỗi JS viết thẳng ra chữ (xử lý \n, \", \u00a0...). */
function giaiChuoi(lit: string): string {
  const q = lit[0];
  let than = lit.slice(1, -1);
  if (q === "`") return than;
  if (q === "'") than = than.replaceAll("\\'", "'").replaceAll('"', '\\"');
  try {
    return JSON.parse(`"${than}"`) as string;
  } catch {
    return than;
  }
}

/** Giống khoaChu() trong packages/shared/src/utils/chu-chay.ts: {tên} thành {…}, gộp khoảng trắng. */
const khoaChu = (t: string): string => t.replace(/\{[^{}]*\}/g, "{…}").replace(/\s+/g, " ").trim();

/** Nhãn dễ hiểu của ô chữ theo chỗ gọi: thuộc tính (placeholder=, alt=), khoá đối tượng (tieuDe:), hoặc thẻ bao quanh. */
function nhanTai(s: string, vt: number): string {
  const truoc = s.slice(Math.max(0, vt - 300), vt);
  let m = /([\w-]+)=\{\s*(?:[^{}]*\?\s*)?(?:[^{}]*:\s*)?$/.exec(truoc);
  if (m && !["className", "key", "onClick"].includes(m[1] ?? "")) return nhanCua(m[1] ?? "");
  m = /(\w+)\??:\s*$/.exec(truoc);
  if (m) return nhanCua(m[1] ?? "");
  const the = [...truoc.matchAll(/<([A-Za-z]\w*)/g)].map((x) => x[1] ?? "");
  const cuoi = the.at(-1);
  if (cuoi) return cuoi in NHAN ? nhanCua(cuoi) : "Chữ trên trang";
  return "Chữ trên trang";
}

interface OChu {
  nhan: string;
  chu: string;
  dong: number;
  tep?: string;
}

/** Các ô chữ của một tệp: mọi chuỗi bọc chu()/chuNoi(), theo thứ tự trong tệp, bỏ trùng. */
function chuTrongTep(p: string): OChu[] {
  const s0 = doc(p);
  // SEO của page kê riêng ở section "SEO của trang".
  const s = boChuThich(s0).replace(/taoMetadata\(\{[\s\S]*?\}\)/g, xoaTrang);
  const ra: OChu[] = [];
  const thay = new Set<string>();
  for (const m of s.matchAll(GOI_CHU)) {
    const chu = khoaChu(giaiChuoi(m[1] ?? ""));
    if (!chu || thay.has(chu)) continue;
    thay.add(chu);
    const vt = m.index ?? 0;
    ra.push({ nhan: nhanTai(s, vt), chu, dong: s0.slice(0, vt).split("\n").length });
  }
  return ra;
}

const DUOI = [".tsx", ".ts", "/index.tsx", "/index.ts"];
const timDuoi = (base: string): string | null => DUOI.map((d) => base + d).find((f) => existsSync(f)) ?? null;
const ghep = (tu: string, duong: string): string => path.join(path.dirname(tu), duong).split(path.sep).join("/");
const thoat = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Tìm tệp của component theo import trong tệp `tu`. */
function timTep(ten: string, tu: string): string | null {
  const s = doc(tu);
  const t = thoat(ten);
  const m = new RegExp(`import\\s*\\{[^}]*\\b${t}\\b[^}]*\\}\\s*from\\s*"([^"]+)"`).exec(s) ?? new RegExp(`import\\s+${t}\\s+from\\s*"([^"]+)"`).exec(s);
  if (!m) return null;
  const duong = m[1] ?? "";
  if (duong.startsWith("@/")) return timDuoi(`${GOC}/${duong.slice(2)}`);
  if (duong.startsWith(".")) return timDuoi(ghep(tu, duong));
  return null;
}

/** Tệp con (features, components/layout) của một component, đệ quy. */
function tepCon(tep: string, da: Set<string>): string[] {
  const ra: string[] = [];
  for (const m of doc(tep).matchAll(/(?:from\s*|import\(\s*)"((?:@\/features|\.)[^"]*)"/g)) {
    const duong = m[1] ?? "";
    const f = timDuoi(duong.startsWith("@/") ? `${GOC}/${duong.slice(2)}` : ghep(tep, duong));
    if (f && !da.has(f) && !f.includes("/lib/")) {
      da.add(f);
      ra.push(f, ...tepCon(f, da));
    }
  }
  return ra;
}

const tuongDoi = (p: string): string => p.replace(`${GOC}/`, "").split("\\").join("/");

interface Section {
  id: string;
  ten: string;
  mo: string;
  tep: string[];
  truong: OChu[];
  muc?: string;
  ds?: { nguon: string; cot: { k: string; nhan: string }[] };
}
interface Trang {
  id: string;
  ten: string;
  url: string;
  section: Section[];
}

/** Tệp đã thuộc một section: không lặp ở section sau. */
const DA_LAY = new Set<string>();

function urlId(url: string): string {
  const rieng: Record<string, string> = { "/": "trang-chu", "/[chinh-sach]": "chinh-sach-khung" };
  return rieng[url] ?? (url.replace(/^\/+|\/+$/g, "").replaceAll("/[slug]", "-chi-tiet").replaceAll("/", "-") || "trang-chu");
}

function keTrang(tepTrang: string, tenTrang: string, url: string): Trang {
  const s1 = boChuThich(doc(tepTrang));
  const seo: OChu[] = [];
  const mSeo = /taoMetadata\(\{([\s\S]*?)\}\)/.exec(s1);
  if (mSeo) {
    for (const x of (mSeo[1] ?? "").matchAll(/(tieuDe|moTa):\s*chu\(\s*("(?:[^"\\]|\\.)*")/g)) {
      seo.push({ nhan: x[1] === "tieuDe" ? "Tiêu đề trên Google" : "Mô tả trên Google", chu: khoaChu(giaiChuoi(x[2] ?? "")), dong: 0, tep: tuongDoi(tepTrang) });
    }
  }
  // Vị trí thẻ theo tệp gốc, khớp số dòng của chuTrongTep.
  const s = doc(tepTrang).replace(/\{\/\*[\s\S]*?\*\/\}/g, xoaTrang);
  const than = s.includes("return (") ? s.slice(s.indexOf("return (")) : s;
  const sections: Section[] = [];
  const tatCa = chuTrongTep(tepTrang);
  const cuoiThe = (vt: number): number => {
    let d = 0;
    for (let i = vt; i < than.length; i++) {
      const c = than[i];
      if (c === "{") d++;
      else if (c === "}") d--;
      else if (c === ">" && d === 0) return i;
    }
    return vt;
  };
  const viTriTag = [...than.matchAll(/<([A-Z]\w+)/g)].filter((m) => (m[1] ?? "") in TEN_SECTION).map((m) => [cuoiThe(m.index ?? 0), m[1] ?? ""] as const);
  const gocThan = s.indexOf(than);
  const thuTu: [number, string][] = [];
  for (const [vt, ten] of viTriTag) {
    const d = s.slice(0, gocThan + vt).split("\n").length;
    if (!thuTu.some(([, t]) => t === ten)) thuTu.push([d, ten]);
  }
  thuTu.forEach(([d, ten], i) => {
    const truoc = i ? (thuTu[i - 1]?.[0] ?? 0) : 0;
    const chuTrang = tatCa.filter((c) => truoc < c.dong && c.dong <= d);
    if (i === thuTu.length - 1) chuTrang.push(...tatCa.filter((c) => c.dong > d));
    const tep = timTep(ten, tepTrang);
    const truong: OChu[] = chuTrang.map((c) => ({ ...c, tep: tuongDoi(tepTrang) }));
    const tepDs: string[] = [];
    if (tep && !DA_LAY.has(tep)) {
      DA_LAY.add(tep);
      for (const f of [tep, ...tepCon(tep, DA_LAY)]) {
        tepDs.push(tuongDoi(f));
        truong.push(...chuTrongTep(f).map((c) => ({ ...c, tep: tuongDoi(f) })));
      }
    }
    const [tenVn, mo] = TEN_SECTION[ten] ?? [ten, ""];
    const sec: Section = { id: ten, ten: tenVn, mo, tep: tepDs.length ? tepDs : tep ? [tuongDoi(tep)] : [], truong };
    if (ten in MUC_KHAC) sec.muc = MUC_KHAC[ten];
    const ds = DS_DATA[ten];
    if (ds && urlId(url).includes("trang-chu")) sec.ds = { nguon: ds[0], cot: ds[1].map((k) => ({ k, nhan: NHAN_TRUONG[k] ?? k })) };
    if (sec.truong.length || sec.ds || sec.muc) sections.push(sec);
  });
  if (seo.length) {
    sections.unshift({
      id: "seo",
      ten: "SEO của trang",
      mo: "Không hiện trên trang: tiêu đề và mô tả khi trang hiện trên Google, khi chia sẻ link",
      tep: [tuongDoi(tepTrang)],
      truong: seo,
    });
  }
  return { id: urlId(url), ten: tenTrang, url, section: sections };
}

const TRANG: [string, string, string][] = [
  ["/page.tsx", "Trang chủ", "/"],
  ["/ve-chung-toi/page.tsx", "Giới thiệu", "/ve-chung-toi"],
  ["/giai-phap/page.tsx", "Giải pháp dịch vụ", "/giai-phap"],
  ["/giai-phap/[slug]/page.tsx", "Trang chi tiết giải pháp", "/giai-phap/[slug]"],
  ["/tin-tuc/page.tsx", "Tin tức", "/tin-tuc"],
  ["/tin-tuc/[slug]/page.tsx", "Trang bài viết", "/tin-tuc/[slug]"],
  ["/tuyen-dung/page.tsx", "Tuyển dụng", "/tuyen-dung"],
  ["/tuyen-dung/[slug]/page.tsx", "Trang chi tiết vị trí", "/tuyen-dung/[slug]"],
  ["/tim-kiem/page.tsx", "Tìm kiếm", "/tim-kiem"],
  ["/[chinhSach]/page.tsx", "Trang chính sách (khung chung)", "/[chinh-sach]"],
];

/** Phần chung toàn web: các tệp chưa thuộc trang nào. */
const CHUNG: [string, string, string, string[]][] = [
  ["header", "Thanh menu trên cùng", "Logo, menu, ô tìm kiếm, nút Liên hệ; menu trên điện thoại", ["components/layout/Header.tsx", "components/layout/HeaderNut.tsx", "components/layout/MenuNgang.tsx", "components/layout/BangMenu.tsx", "components/layout/MenuMobile.tsx", "components/layout/ThanhTimKiem.tsx", "components/layout/LinkMenu.tsx", "lib/menu.ts", "features/search/goi-y.ts"]],
  ["footer", "Chân trang", "Giới thiệu ngắn, liên hệ, chính sách, mạng xã hội", ["components/layout/Footer.tsx", "components/layout/LienKetFooter.tsx", "components/layout/kenh-lien-he.tsx"]],
  ["nut-noi", "Nút nổi góc màn hình", "Zalo, Messenger, gọi điện, mở trợ lý", ["components/layout/CtaNoi.tsx"]],
  ["popup-lien-he", "Popup liên hệ", "Hộp để lại thông tin khi bấm Liên hệ", ["features/contact/HopLienHe.tsx", "features/contact/FormLienHe.tsx", "features/contact/ChonNhuCau.tsx"]],
  ["dang-nhap", "Hộp đăng nhập", "", ["features/auth/HopDangNhap.tsx"]],
  ["tro-ly", "Khung trợ lý AI", "Lời chào, câu gợi ý, form để lại số trong khung chat (chữ trả lời ở mục riêng bên dưới)", ["features/assistant/KhungTroLy.tsx", "features/assistant/NoiDungTroLy.tsx", "features/assistant/FormSoDienThoai.tsx", "features/assistant/hang-so.ts"]],
  ["video", "Hộp phát video", "", ["features/video/HopVideo.tsx", "features/video/KhungPhat.tsx", "features/video/NutVideo.tsx", "features/video/OPhat.tsx", "features/video/VideoTuPhat.tsx"]],
  ["chu-chung", "Chữ dùng chung", "Đường dẫn, phân trang, hộp thoại, thông báo", ["components/ui/DuongDan.tsx", "components/ui/PhanTrang.tsx", "components/ui/HopThoai.tsx", "components/ui/DaiBuoc.tsx", "components/ui/ThongBao.tsx", "app/(site)/layout.tsx", "features/policies/NutChep.tsx", "features/policies/NutIn.tsx"]],
  ["loi", "Trang lỗi", "Trang không tìm thấy (404) và trang lỗi", ["app/(site)/not-found.tsx", "app/global-not-found.tsx", "components/layout/NoiDung404.tsx", "app/error.tsx"]],
];

function keChu(): number {
  const dsTrang = TRANG.map(([p, t, u]) => keTrang(APP + p, t, u));
  const secChung: Section[] = [];
  for (const [id, ten, mo, teps] of CHUNG) {
    const truong = teps.flatMap((t) => (existsSync(`${GOC}/${t}`) ? chuTrongTep(`${GOC}/${t}`).map((c) => ({ ...c, tep: t })) : []));
    if (truong.length) secChung.push({ id, ten, mo, tep: teps, truong });
  }
  dsTrang.unshift({ id: "chung", ten: "Toàn web (menu, chân trang, popup...)", url: "", section: secChung });

  // Kịch bản demo theo ngành dài (hàng trăm câu): tách thành section riêng ngay sau section chứa nó.
  for (const t of dsTrang) {
    const moi: Section[] = [];
    for (const sec of t.section) {
      moi.push(sec);
      const kb = sec.truong.filter((f) => f.tep?.endsWith("kich-ban-demo.ts"));
      if (kb.length) {
        sec.truong = sec.truong.filter((f) => !f.tep?.endsWith("kich-ban-demo.ts"));
        moi.push({ id: "kich-ban-demo", ten: "Kịch bản demo theo ngành", mo: "Câu hỏi, câu trả lời mẫu chạy trong demo của banner, theo từng ngành", tep: ["features/home/demo/kich-ban-demo.ts"], truong: kb });
      }
    }
    t.section = moi;
  }

  writeFileSync(RA_CHU, `${JSON.stringify({ trang: dsTrang }, null, 1)}\n`);
  for (const t of dsTrang) console.log(t.ten, "|", t.section.map((s) => `${s.ten}(${s.truong.length}${s.ds ? "+ds" : ""})`).join(" / "));
  return dsTrang.reduce((a, t) => a + t.section.reduce((b, s) => b + s.truong.length, 0), 0);
}

/* ---------------- Ảnh giao diện ---------------- */

/** Đường dẫn ảnh .webp của web viết thẳng trong code. */
const RE_ANH = /\/images\/[\w/-]+\.webp/g;

const duyet = (d: string, loc: (ten: string) => boolean): string[] =>
  existsSync(d)
    ? readdirSync(d).flatMap((t) => {
        const p = `${d}/${t}`;
        if (statSync(p).isDirectory()) return t === "node_modules" || t.startsWith(".") ? [] : duyet(p, loc);
        return loc(t) ? [p] : [];
      })
    : [];

interface ChoCode {
  ten: string;
  /** Đường dẫn trang, có thể còn "[slug]" (backend thay bằng một mục đang hiện). Trống khi không rõ trang. */
  url: string;
}

/** Mọi tệp code một trang kéo theo (import thường và import động), gồm chính nó. */
function tepKeoTheo(tep: string, da = new Set<string>()): Set<string> {
  if (da.has(tep)) return da;
  da.add(tep);
  for (const m of boChuThich(doc(tep)).matchAll(/(?:from\s*|import\(\s*)"((?:@\/|\.)[^"]*)"/g)) {
    const duong = m[1] ?? "";
    const f = timDuoi(duong.startsWith("@/") ? `${GOC}/${duong.slice(2)}` : ghep(tep, duong));
    if (f) tepKeoTheo(f, da);
  }
  return da;
}

/** Trang có gọi component mà không truyền `anh`, tức là dùng ảnh mặc định của component. */
const dungAnhMacDinh = (ten: string, tep: Set<string>): boolean =>
  [...tep].some((f) => [...doc(f).matchAll(new RegExp(`<${ten}\\b[\\s\\S]*?\\n\\s*/?>`, "g"))].some((m) => !/\sanh=/.test(m[0])));

/**
 * Ảnh viết thẳng trong code hiện ở trang nào. Không tính dữ liệu gốc của giải pháp, chính sách, bài viết: bản thật ở MongoDB,
 * backend tự dò. Riêng ảnh ba bước ở trang chủ vẫn lấy từ dữ liệu gốc (quản trị chỉ sửa chữ).
 */
function keChoDungAnh(): Record<string, ChoCode[]> {
  const toanWeb: ChoCode = { ten: "Toàn web", url: "/" };
  const chung = new Set([`${GOC}/app/layout.tsx`, `${APP}/layout.tsx`].filter((f) => existsSync(f)).flatMap((f) => [...tepKeoTheo(f)]));
  const trang = TRANG.map(([p, ten, url]) => ({ ten, url, tep: tepKeoTheo(APP + p) }));
  const ra = new Map<string, ChoCode[]>();
  const them = (duong: string, cho: ChoCode[]) => {
    const cu = ra.get(duong) ?? [];
    ra.set(duong, [...cu, ...cho.filter((c) => !cu.some((x) => x.ten === c.ten))]);
  };
  for (const f of duyet(GOC, (t) => /\.(tsx?|css)$/.test(t))) {
    const s = boChuThich(doc(f));
    for (const m of s.matchAll(RE_ANH)) {
      const macDinh = /[{,]\s*anh = "$/.test(s.slice(0, m.index)) && f.endsWith(".tsx");
      const o = trang.filter((t) => t.tep.has(f) && (!macDinh || dungAnhMacDinh(path.posix.basename(f, ".tsx"), t.tep)));
      const khap = chung.has(f) || o.length === trang.length;
      them(m[0], khap ? [toanWeb] : o.length ? o.map(({ ten, url }) => ({ ten, url })) : [{ ten: "Code web", url: "" }]);
    }
  }
  const trangChu = `${REPO}/apps/api/src/modules/website-chung/du-lieu-goc/trang-chu.ts`;
  for (const m of boChuThich(doc(trangChu)).matchAll(RE_ANH)) them(m[0], [{ ten: "Trang chủ", url: "/" }]);
  // Đã hiện ở mọi trang thì không kể lại từng trang.
  return Object.fromEntries([...ra].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, v.includes(toanWeb) ? [toanWeb] : v]));
}

function keAnh(): { anh: number; dung: number } {
  const goc = `${REPO}/apps/web/public`;
  const anh = duyet(`${goc}/images`, (t) => t.endsWith(".webp"))
    .map((p) => {
      const b = readFileSync(p);
      const duong = p.slice(goc.length);
      const thuMuc = path.posix.dirname(duong.slice("/images/".length));
      return { duong, ten: path.posix.basename(p), thuMuc: thuMuc === "." ? "chung" : thuMuc, ...kichThuocWebp(b), kb: Math.round(b.length / 1024) };
    })
    .sort((a, c) => a.duong.localeCompare(c.duong));
  const trongCode = keChoDungAnh();
  writeFileSync(RA_ANH, `${JSON.stringify({ anh, trongCode }, null, 1)}\n`);
  return { anh: anh.length, dung: Object.keys(trongCode).length };
}

const tongChu = keChu();
console.log("Tổng ô chữ:", tongChu);
const kqAnh = keAnh();
console.log(`Ảnh giao diện: ${kqAnh.anh} tệp, code dùng thẳng ${kqAnh.dung} đường dẫn.`);
