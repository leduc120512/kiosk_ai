import type { NhuCauTuVan } from "../types/lien-he";
import type { DuLieuChung } from "../types/site";
import type { TraLoiTroLy } from "../types/tro-ly";
import { BIEN_CHUNG, dichSau } from "../utils/chu-chay";
import { CAU_HINH_SITE } from "./site";

/**
 * MỌI chữ của Trợ lý Kiosk AI nằm ở đây (nhãn giao diện, tin nhắn mở đầu, mẫu câu trả lời, form để lại số,
 * chuyên viên tư vấn, từ khoá dò câu hỏi), để sau làm đa ngôn ngữ chỉ cần thêm bản dịch của module này.
 * Component và bộ trả lời không viết chữ riêng.
 * Mẫu câu có chỗ trống dạng `{ten}`, điền bằng `dienMau` (utils/dinh-dang.ts).
 * Từ khoá viết không dấu, chữ thường; câu hỏi được bỏ dấu trước khi so.
 * Module nhỏ (chỉ kéo thêm cấu hình site), để nút nổi tải cùng trang dùng được nhãn mà không nặng thêm.
 */

/** Gợi ý bấm nhanh lúc mở trợ lý, và khi trợ lý chưa hiểu câu hỏi. */
const GOI_Y = ["Kiosk AI làm được gì?", "Bảng giá các gói", "Chạy thử như thế nào?", "Dữ liệu có an toàn không?", "Gặp chuyên viên tư vấn"];

export const CHU_TRO_LY = {
  giaoDien: {
    ten: "Trợ lý Kiosk AI",
    /** Nhãn tin của trợ lý sau khi đã chuyển cho chuyên viên, để phân biệt với tin của chuyên viên. */
    tenNgan: "Trợ lý AI",
    trangThai: "Đang trực tuyến",
    dangNghi: "Đang suy nghĩ...",
    dangTai: "Đang mở trợ lý...",
    oNhap: "Nhập câu hỏi của bạn...",
    nhanONhap: "Câu hỏi cho trợ lý",
    gui: "Gửi câu hỏi",
    thuNho: "Thu nhỏ trợ lý",
    lamMoi: "Bắt đầu lại cuộc trò chuyện",
    cuocTroChuyen: "Cuộc trò chuyện với trợ lý",
    goiY: "Gợi ý câu hỏi",
    kenhKhac: "Hoặc liên hệ",
    /** Nút tròn mở trợ lý (riêng, nằm trên nút liên hệ). */
    moNut: "Mở Trợ lý Kiosk AI",
    dongNut: "Đóng Trợ lý Kiosk AI",
    /** Chữ hiện cạnh nút khi rê chuột (web). */
    nhanNut: "Hỏi Trợ lý Kiosk AI",
    huyHieuNut: "AI",
    loi: "Mình đang gặp trục trặc nhỏ, bạn thử hỏi lại sau ít phút nhé.",
  },

  goiY: GOI_Y,

  /** Các tin nhắn hướng dẫn có sẵn khi mở trợ lý. */
  loiChao: [
    { doan: ["Xin chào, mình là Trợ lý Kiosk AI. Mình trả lời nhanh các câu hỏi về Kiosk AI và website này."] },
    {
      doan: ["Bạn có thể hỏi mình về:"],
      danhSach: [
        "Các giải pháp: trợ lý trong phần mềm, chatbot, kiosk, AI đọc chứng từ",
        "Bảng giá và gói dùng thử",
        "Cách chạy thử, thời gian triển khai",
        "Cách liên hệ chuyên viên tư vấn",
      ],
    },
    {
      doan: ["Gõ tự nhiên như khi nhắn tin, ví dụ “kiosk có đọc được CCCD không?”, hoặc chọn một gợi ý bên dưới."],
      goiY: GOI_Y,
    },
  ] satisfies TraLoiTroLy[],

  /**
   * Chuyên viên nhận yêu cầu khi khách để lại số trong khung chat.
   * TRƯỚC KHI CHẠY THẬT: tên, chức danh phải là một nhân viên tư vấn có thật của Kiosk AI (người sẽ gọi lại khách),
   * và đổi theo người trực. Không để tên giả khi web đã công khai.
   */
  chuyenVien: {
    hoTen: "Vũ Thị Ngọc Ánh",
    /** Tên gọi trong câu, nhãn trên bong bóng tin của chuyên viên. */
    tenGoi: "Ngọc Ánh",
    /** Chữ trên ảnh đại diện tròn (không dùng ảnh thật). */
    chuVietTat: "NA",
    vaiTro: "Chuyên viên tư vấn Kiosk AI",
    trangThai: "Đang phụ trách yêu cầu của bạn",
    /** Giờ gọi lại: lấy theo giờ làm việc của công ty. */
    gioGoiLai: CAU_HINH_SITE.lienHe.gioLamViec,
    /** Gợi ý dưới tin của chuyên viên: khách vẫn hỏi tiếp trợ lý được (bỏ "Gặp chuyên viên tư vấn" ở cuối GOI_Y). */
    goiY: GOI_Y.slice(0, -1),
    daChuyen: "Đã chuyển cho chuyên viên {hoTen}",
    dangSoan: "{tenGoi} đang soạn tin...",
    /** Xưng hô với khách: có tên thì "anh/chị {ten}". */
    xung: "anh/chị",
    xungTen: "anh/chị {ten}",
    /**
     * Tin duy nhất của chuyên viên, đúng với web chưa có chat người thật: hẹn GỌI LẠI trong giờ hành chính,
     * không hứa số phút, không giả vờ trò chuyện trực tiếp.
     */
    tinNhan: {
      chao: "Chào {xung}, em là {tenGoi}, chuyên viên tư vấn của Kiosk AI.",
      daNhan: "Em đã nhận số {so}. Em sẽ gọi lại cho {xungNgan} trong giờ hành chính:",
      ket: "Trong lúc chờ, {xungNgan} cứ hỏi tiếp Trợ lý AI ngay trong khung chat này nhé.",
    },
  },

  /** Form để lại số điện thoại trong khung chat. */
  form: {
    tieuDe: "Để lại số điện thoại",
    moDau: "Bạn để lại số điện thoại, chuyên viên tư vấn sẽ gọi lại cho bạn.",
    moiTuDong: "Bạn muốn chuyên viên gọi lại tư vấn kỹ hơn không? Để lại số điện thoại, mình chuyển ngay. Không cần thì bạn cứ hỏi tiếp nhé.",
    thaySo: "Có phải bạn muốn để lại số {so} để chuyên viên gọi lại? Bạn kiểm tra rồi bấm gửi nhé.",
    daCoSo: "Chuyên viên {tenGoi} đã nhận số {so} và sẽ gọi lại cho bạn trong giờ hành chính.",
    nhanSo: "Số điện thoại",
    goiYSo: "09xx xxx xxx",
    nhanTen: "Tên của bạn (không bắt buộc)",
    goiYTen: "Nguyễn Văn A",
    nhanNhuCau: "Cần tư vấn về",
    gui: "Gửi số điện thoại",
    dangGui: "Đang gửi...",
    ghiChu: "Chỉ dùng để chuyên viên gọi lại tư vấn.",
    loiThieuSo: "Bạn nhập số điện thoại giúp mình.",
    loiSaiSo: "Số điện thoại chưa đúng, ví dụ 0912 345 678.",
    loiChung: "Thông tin chưa hợp lệ, bạn kiểm tra lại giúp mình.",
    loiGui: "Chưa gửi được, bạn thử lại sau ít phút.",
    daGui: "Đã gửi số {so}",
    /** Gửi lên như form liên hệ (cần họ tên): khách không nhập tên thì ghi dòng này. */
    tenMacDinh: "Khách để lại số qua Trợ lý Kiosk AI",
    /** Ghi chú kèm yêu cầu cho chuyên viên. */
    moTa: "Gửi từ Trợ lý Kiosk AI trên website. Câu hỏi gần nhất: {cauHoi}",
  },

  /** "Cần tư vấn về" chọn sẵn theo chủ đề đang hỏi (chuDe của câu trả lời). Không có thì dùng `nhuCauMacDinh`. */
  nhuCauTheoChuDe: {
    "tro-ly-ai-trong-phan-mem": "Trợ lý AI cho phần mềm",
    "kiosk-ai-tu-phuc-vu": "Kiosk AI",
    "ai-doc-chung-tu": "AI đọc chứng từ",
    "ai-rieng-tren-du-lieu-rieng": "Xây AI riêng",
    "dung-thu": "Trợ lý AI cho phần mềm",
  } as Record<string, NhuCauTuVan>,
  nhuCauMacDinh: "Chưa rõ, cần tư vấn" as NhuCauTuVan,

  /** Mẫu câu trả lời. Chỗ `{...}` được điền từ dữ liệu của web. */
  traLoi: {
    chuaHieu: {
      doan: [
        "Câu này mình chưa có thông tin để trả lời chắc chắn.",
        "Bạn để lại số điện thoại, chuyên viên sẽ trả lời giúp bạn. Hoặc thử một gợi ý bên dưới nhé.",
      ],
    },
    deLaiSo: "Để lại số điện thoại",
    chao: { doan: ["Chào bạn! Bạn cần mình giúp gì về Kiosk AI?"] },
    camOn: { doan: ["Không có gì ạ. Bạn cần thêm thông tin gì cứ hỏi mình nhé."] },
    /** Khách muốn được gọi lại, gặp chuyên viên: câu này đi kèm form để lại số. */
    goiLai: { doan: ["Bạn để lại số điện thoại ngay bên dưới, chuyên viên Kiosk AI sẽ gọi lại tư vấn miễn phí trong giờ làm việc."] },
    lienHe: {
      doan: ["Thông tin liên hệ Kiosk AI:"],
      ket: "Muốn chuyên viên gọi lại thì bạn để lại số điện thoại nhé.",
      vanPhong: "Văn phòng: {diaChi}",
      hotline: "Hotline: {hotline}",
      email: "Email: {email}",
      gioLam: "Làm việc {gio}",
    },
    bangGia: {
      mo: "Kiosk AI có {so} gói:",
      dong: "{ten}: {gia} ({ghiChu}). {moTa}",
      ket: "Gói theo mức sử dụng và theo dự án cần khảo sát nhanh để báo giá đúng.",
      xemBangGia: "Xem bảng giá",
      nhanBaoGia: "Nhận báo giá",
      goiY: ["Chạy thử như thế nào?", "Gặp chuyên viên tư vấn"],
    },
    chayThu: {
      mo: "Gói {ten} ({gia}): {moTa}",
      trongGoi: "Trong gói có:",
      goiY: ["Bảng giá các gói", "Dữ liệu có an toàn không?"],
    },
    trienKhai: {
      mo: "Triển khai đi từng bước, bắt đầu nhỏ, đo được kết quả rồi mới mở rộng:",
      buoc: "Bước {so}, {tieuDe}: {moTa}",
      datLich: "Đặt lịch khảo sát",
    },
    xemCachTrienKhai: "Xem cách triển khai",
    cauHoi: {
      xemGiaiPhap: "Xem giải pháp {ten}",
      goiYSauThoiGian: ["Chạy thử như thế nào?", "Gặp chuyên viên tư vấn"],
    },
    gioiThieu: {
      cacGiaiPhap: "Các giải pháp hiện có:",
      dong: "{ten}: {tomTat}",
      xem: "Xem các giải pháp",
    },
    giaiPhap: {
      phuHop: "Phù hợp khi: {ds}.",
      xemChiTiet: "Xem chi tiết",
      nhanTuVan: "Nhận tư vấn",
      goiY: ["Bảng giá các gói", "Chạy thử như thế nào?"],
    },
    nganh: {
      mo: "Kiosk AI đang làm cho nhiều ngành:",
      ket: "Bạn cho mình biết ngành của bạn, hoặc để lại số điện thoại để chuyên viên gợi ý giải pháp hợp nhất.",
      xemDemo: "Xem demo theo ngành",
    },
    tuyenDung: {
      doan: ["Kiosk AI đang tuyển kỹ sư AI, kỹ sư phần mềm và một số vị trí khác. Bạn xem danh sách và nộp hồ sơ ở trang Tuyển dụng."],
      xem: "Xem vị trí đang tuyển",
    },
    tinTuc: {
      doan: ["Bài viết mới về AI cho doanh nghiệp, tin ra mắt sản phẩm và hướng dẫn đều ở trang Tin tức."],
      xem: "Xem tin tức",
    },
  },

  /** Từ khoá dò câu hỏi (không dấu). Câu hỏi chứa cụm nào thì mục đó được cộng điểm theo số từ của cụm. */
  tuKhoa: {
    chao: ["xin chao", "chao", "chao ban", "hello", "hi", "alo"],
    camOn: ["cam on", "thanks", "thank you", "tot qua", "hay qua"],
    /** Hỏi thông tin liên hệ (địa chỉ, hotline...): trả lời thông tin, kèm nút mở form. */
    lienHe: ["lien he", "goi dien", "hotline", "so dien thoai", "sdt", "email", "dia chi", "van phong", "gio lam viec", "o dau"],
    /** Muốn được gọi lại, gặp người: trả lời kèm form để lại số. Bằng điểm với "liên hệ" thì mục này thắng. */
    deLaiSo: [
      "tu van", "muon tu van", "can tu van", "tu van giup", "dang ky tu van", "chuyen vien", "nhan vien", "nguoi that", "gap",
      "goi lai", "goi cho toi", "goi cho minh", "lien he lai", "de lai so", "bao gia chi tiet", "gui bao gia", "muon bao gia",
    ],
    bangGia: ["gia", "bang gia", "bao gia", "gia ca", "chi phi", "bao nhieu tien", "het bao nhieu", "goi", "cac goi", "phi", "mien phi", "tien"],
    chayThu: ["chay thu", "dung thu", "thu nghiem", "thu truoc", "demo", "trial", "test"],
    trienKhai: ["trien khai", "cac buoc", "quy trinh trien khai", "bat dau", "bat dau tu dau", "cach lam", "lap dat"],
    gioiThieu: ["lam duoc gi", "lam gi", "lam nhung gi", "giai phap", "dich vu", "san pham", "co nhung gi", "kiosk ai la gi", "cong ty", "gioi thieu"],
    nganh: ["nganh", "linh vuc", "phu hop voi"],
    tuyenDung: ["tuyen dung", "viec lam", "ung tuyen", "xin viec", "cv", "tuyen", "lam viec tai"],
    tinTuc: ["tin tuc", "bai viet", "blog", "tin moi", "kien thuc"],
    /** Thêm cho từng giải pháp (theo slug), ngoài tên của nó. Giải pháp chưa có ở đây thì chỉ khớp theo tên. */
    giaiPhap: {
      "tro-ly-ai-trong-phan-mem": ["tro ly", "trong phan mem", "huong dan su dung", "chi nut", "khoanh", "nut bam", "nguoi moi", "tai lieu huong dan"],
      "chatbot-da-kenh": ["chatbot", "chat bot", "zalo", "messenger", "facebook", "fanpage", "da kenh", "nhan tin", "tra loi khach", "ngoai gio"],
      "kiosk-ai-tu-phuc-vu": ["kiosk", "tu phuc vu", "cccd", "can cuoc", "so thu tu", "xep hang", "sanh", "mot cua", "in phieu", "le tan", "giong noi"],
      "ai-doc-chung-tu": ["chung tu", "hoa don", "phieu nhap", "hop dong", "ocr", "doc anh", "nhap lieu", "nhap tay", "ke toan", "ban quet", "scan"],
      "tu-dong-hoa-quy-trinh": ["quy trinh", "tu dong", "tu dong hoa", "email", "phan loai", "phieu yeu cau", "chia viec", "don tu", "han xu ly"],
      "ai-rieng-tren-du-lieu-rieng": ["du lieu rieng", "may chu rieng", "on premise", "noi bo", "tai lieu noi bo", "ai rieng", "tu van hanh", "ma nguon"],
    } as Record<string, string[]>,
    /** Thêm cho từng câu hỏi thường gặp (theo id trong dữ liệu trang chủ), ngoài chính câu hỏi. */
    cauHoi: {
      q2: ["tra loi sai", "sai", "chinh xac", "bia", "nham", "tin cay", "co dung khong"],
      q3: ["du lieu", "luu o dau", "de o dau", "bao mat", "an toan", "may chu", "rieng tu", "lo du lieu"],
      q4: ["sua phan mem", "thay phan mem", "thay he thong", "tich hop", "gan vao", "mot dong ma", "plugin", "api", "crm", "co phai sua"],
      q5: ["bao lau", "thoi gian", "may ngay", "may tuan", "mat bao lau", "khi nao chay"],
    } as Record<string, string[]>,
  },
};

let nhoChu: { bang: DuLieuChung["chu"] | undefined; chu: typeof CHU_TRO_LY } | null = null;

/**
 * Chữ của trợ lý đang dùng: CHU_TRO_LY qua `dichSau()` (ô đã sửa ở quản trị thay chữ gốc). Gọi lúc chạy (trong component,
 * trong hàm), không gọi ở đầu module: bảng chữ đã sửa chỉ có sau khi nạp. Nhớ theo bảng chữ đang dùng, bảng đổi thì dịch lại.
 * Giá trị so sánh ("Cần tư vấn về": nhuCauTheoChuDe, nhuCauMacDinh) đọc thẳng CHU_TRO_LY, không qua hàm này.
 */
export function chuTroLy(): typeof CHU_TRO_LY {
  const bang = (globalThis as { [BIEN_CHUNG]?: DuLieuChung })[BIEN_CHUNG]?.chu;
  if (!nhoChu || nhoChu.bang !== bang) nhoChu = { bang, chu: dichSau(CHU_TRO_LY) };
  return nhoChu.chu;
}
