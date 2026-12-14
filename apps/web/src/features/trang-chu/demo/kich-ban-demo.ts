/*
 * Kịch bản demo trợ lý ở hero, mỗi ngành một phần mềm mẫu. Đây là dữ liệu MINH HOẠ của giao diện
 * (không phải nội dung nghiệp vụ), khoá theo id ngành nghề trong dữ liệu trang chủ (NganhNghe.id).
 * Thêm ngành: thêm một mục vào KICH_BAN_DEMO với khoá trùng id ngành.
 */

/** Chỗ trợ lý có thể khoanh: mục menu đang mở, thẻ thứ i, nút thứ i trên thanh công cụ. */
export type KhoaDich = "menu" | "the-0" | "the-1" | "the-2" | "nut-0" | "nut-1" | "nut-2";
export type Buoc = readonly [KhoaDich, string];

export interface CauHoiDemo {
  hoi: string;
  buoc: Buoc[];
  nguon: string;
}

export interface KichBanDemo {
  /** Địa chỉ giả trên thanh trình duyệt. */
  url: string;
  tenPhanMem: string;
  menu: string[];
  /** Mục menu đang mở, phải có trong `menu`. */
  menuMo: string;
  the: [string, string, string];
  oTim: string;
  /** Ba nút công cụ, nút cuối là nút chính (màu xanh). */
  nut: [string, string, string];
  /** Bốn cột: cột 3 căn phải, cột 4 ẩn trên mobile. */
  cot: [string, string, string, string];
  /** Mỗi dòng 4 ô; `canhBao: true` thì ô cột 3 tô đỏ. */
  dong: { o: [string, string, string, string]; canhBao?: boolean }[];
  cauHoi: CauHoiDemo[];
}

export const KICH_BAN_DEMO: Record<string, KichBanDemo> = {
  "san-xuat": {
    url: "quanlykho.congtyban.vn",
    tenPhanMem: "Quản lý kho",
    menu: ["Tổng quan", "Đơn hàng", "Kho hàng", "Khách hàng", "Báo cáo", "Cài đặt"],
    menuMo: "Kho hàng",
    the: ["Tồn kho", "Phiếu nhập", "Phiếu xuất"],
    oTim: "Tìm mã hoặc tên hàng",
    nut: ["Sắp hết hàng", "Xuất Excel", "Tạo phiếu"],
    cot: ["Mã", "Tên hàng", "Tồn", "Đơn vị"],
    dong: [
      { o: ["HH-0112", "Ống nhựa PVC phi 21", "1.240", "m"] },
      { o: ["HH-0157", "Xi măng PCB40", "86", "bao"] },
      { o: ["HH-0203", "Sơn lót chống kiềm 18L", "4", "thùng"], canhBao: true },
      { o: ["HH-0219", "Dây điện đôi 2x1.5", "3.500", "m"] },
      { o: ["HH-0288", "Vít bắn tôn 5cm", "12", "hộp"] },
      { o: ["HH-0301", "Gạch ốp 30x60", "640", "m²"] },
      { o: ["HH-0342", "Keo dán gạch 25kg", "2", "bao"], canhBao: true },
    ],
    cauHoi: [
      {
        hoi: "Tạo phiếu xuất kho thế nào?",
        buoc: [
          ["menu", "Mở mục Kho hàng ở menu trái"],
          ["the-2", "Chọn thẻ Phiếu xuất"],
          ["nut-2", "Bấm Tạo phiếu, chọn hàng, số lượng rồi Gửi duyệt"],
        ],
        nguon: "Hướng dẫn sử dụng, mục 4.2",
      },
      {
        hoi: "Xem hàng sắp hết ở đâu?",
        buoc: [
          ["the-0", "Mở thẻ Tồn kho"],
          ["nut-0", "Bấm bộ lọc Sắp hết hàng, số đỏ là dưới mức tối thiểu"],
        ],
        nguon: "Câu hỏi thường gặp, mục Tồn kho",
      },
      {
        hoi: "Xuất báo cáo tồn ra Excel",
        buoc: [
          ["the-0", "Mở thẻ Tồn kho"],
          ["nut-1", "Bấm Xuất Excel, file tải về máy"],
        ],
        nguon: "Hướng dẫn sử dụng, mục 6.1",
      },
    ],
  },

  "benh-vien": {
    url: "his.benhvienban.vn",
    tenPhanMem: "Quản lý khám bệnh",
    menu: ["Tổng quan", "Tiếp đón", "Lịch hẹn", "Khám bệnh", "Viện phí", "Báo cáo"],
    menuMo: "Lịch hẹn",
    the: ["Hôm nay", "Tái khám", "Đã huỷ"],
    oTim: "Tìm tên hoặc mã bệnh nhân",
    nut: ["Chưa đến", "Gửi SMS nhắc", "Đặt lịch"],
    cot: ["Mã BN", "Bệnh nhân", "Giờ hẹn", "Khoa"],
    dong: [
      { o: ["BN-2041", "Nguyễn Thị Lan", "07:30", "Nội tổng quát"], canhBao: true },
      { o: ["BN-2057", "Trần Văn Hùng", "08:15", "Tim mạch"] },
      { o: ["BN-2063", "Lê Minh Châu", "08:40", "Nhi"] },
      { o: ["BN-2078", "Phạm Thu Trang", "09:00", "Sản phụ khoa"] },
      { o: ["BN-2085", "Đặng Quốc Việt", "07:45", "Cơ xương khớp"], canhBao: true },
      { o: ["BN-2092", "Bùi Hải Yến", "09:30", "Da liễu"] },
      { o: ["BN-2104", "Võ Thành Nam", "10:00", "Tai mũi họng"] },
    ],
    cauHoi: [
      {
        hoi: "Đặt lịch tái khám thế nào?",
        buoc: [
          ["menu", "Mở mục Lịch hẹn ở menu trái"],
          ["the-1", "Chọn thẻ Tái khám"],
          ["nut-2", "Bấm Đặt lịch, chọn bác sĩ và giờ còn trống"],
        ],
        nguon: "Quy trình tiếp đón, mục 2.3",
      },
      {
        hoi: "Nhắc bệnh nhân chưa đến?",
        buoc: [
          ["nut-0", "Bấm lọc Chưa đến, giờ đỏ là đã quá hẹn"],
          ["nut-1", "Bấm Gửi SMS nhắc cho các bệnh nhân đã chọn"],
        ],
        nguon: "Câu hỏi thường gặp, mục Lịch hẹn",
      },
      {
        hoi: "Xem lịch đã huỷ ở đâu?",
        buoc: [["the-2", "Chọn thẻ Đã huỷ, mỗi lịch có ghi lý do huỷ"]],
        nguon: "Hướng dẫn sử dụng, mục 3.1",
      },
    ],
  },

  "ngan-hang": {
    url: "crm.nganhangban.vn",
    tenPhanMem: "Chăm sóc khách hàng",
    menu: ["Tổng quan", "Khách hàng", "Thẻ", "Khoản vay", "Giao dịch", "Báo cáo"],
    menuMo: "Thẻ",
    the: ["Đang hoạt động", "Tạm khoá", "Phát hành"],
    oTim: "Tìm số thẻ, CCCD hoặc tên",
    nut: ["Sắp hết hạn", "Khoá tạm", "Phát hành thẻ"],
    cot: ["Số thẻ", "Chủ thẻ", "Hạn", "Loại"],
    dong: [
      { o: ["4512 •••• 0931", "Phạm Quốc Bảo", "08/28", "Ghi nợ"] },
      { o: ["5288 •••• 1174", "Đỗ Thu Hà", "01/27", "Tín dụng"], canhBao: true },
      { o: ["4512 •••• 2208", "Lý Thanh Tùng", "11/29", "Ghi nợ"] },
      { o: ["9704 •••• 5530", "Trịnh Mai Phương", "02/27", "Nội địa"], canhBao: true },
      { o: ["5288 •••• 7712", "Cao Minh Khôi", "06/30", "Tín dụng"] },
      { o: ["4512 •••• 8046", "Hồ Ngọc Diệp", "09/28", "Ghi nợ"] },
      { o: ["9704 •••• 3319", "Mai Văn Lực", "12/29", "Nội địa"] },
    ],
    cauHoi: [
      {
        hoi: "Khoá thẻ tạm thời cho khách?",
        buoc: [
          ["menu", "Mở mục Thẻ ở menu trái"],
          ["the-0", "Ở thẻ Đang hoạt động, tìm theo số CCCD của khách"],
          ["nut-1", "Bấm Khoá tạm, chọn lý do Mất thẻ"],
        ],
        nguon: "Quy trình nghiệp vụ thẻ, mục 5.1",
      },
      {
        hoi: "Thẻ nào sắp hết hạn?",
        buoc: [
          ["the-0", "Mở thẻ Đang hoạt động"],
          ["nut-0", "Bấm lọc Sắp hết hạn, hạn đỏ là còn dưới 60 ngày"],
        ],
        nguon: "Câu hỏi thường gặp, mục Thẻ",
      },
      {
        hoi: "Phát hành lại thẻ bị hỏng?",
        buoc: [
          ["the-2", "Chọn thẻ Phát hành"],
          ["nut-2", "Bấm Phát hành thẻ, chọn lý do Thẻ hỏng"],
        ],
        nguon: "Quy trình nghiệp vụ thẻ, mục 6.2",
      },
    ],
  },

  "hanh-chinh": {
    url: "motcua.phuongban.gov.vn",
    tenPhanMem: "Một cửa điện tử",
    menu: ["Tổng quan", "Tiếp nhận", "Hồ sơ", "Trả kết quả", "Thống kê", "Cài đặt"],
    menuMo: "Hồ sơ",
    the: ["Đang xử lý", "Quá hạn", "Đã trả"],
    oTim: "Tìm mã hồ sơ hoặc tên công dân",
    nut: ["Sắp đến hạn", "Chuyển xử lý", "Tiếp nhận"],
    cot: ["Mã hồ sơ", "Thủ tục", "Còn lại", "Người nộp"],
    dong: [
      { o: ["HS-10421", "Đăng ký khai sinh", "3 ngày", "Ngô Văn Tài"] },
      { o: ["HS-10437", "Chứng thực bản sao", "Hôm nay", "Lương Thị Hoa"], canhBao: true },
      { o: ["HS-10452", "Đăng ký tạm trú", "5 ngày", "Kiều Minh Tâm"] },
      { o: ["HS-10468", "Xác nhận tình trạng hôn nhân", "2 ngày", "Tạ Quang Huy"] },
      { o: ["HS-10473", "Đăng ký kết hôn", "Hôm nay", "Đinh Thị Mến"], canhBao: true },
      { o: ["HS-10489", "Cấp bản sao trích lục", "4 ngày", "Châu Văn Lộc"] },
      { o: ["HS-10495", "Đăng ký khai tử", "6 ngày", "Lâm Thị Bích"] },
    ],
    cauHoi: [
      {
        hoi: "Tiếp nhận hồ sơ mới thế nào?",
        buoc: [
          ["menu", "Mở mục Hồ sơ ở menu trái"],
          ["the-0", "Chọn thẻ Đang xử lý"],
          ["nut-2", "Bấm Tiếp nhận, quét CCCD gắn chip để tự điền thông tin"],
        ],
        nguon: "Quy trình một cửa, mục 1.2",
      },
      {
        hoi: "Hồ sơ nào sắp trễ hạn?",
        buoc: [
          ["the-0", "Mở thẻ Đang xử lý"],
          ["nut-0", "Bấm lọc Sắp đến hạn, chữ đỏ là phải trả trong hôm nay"],
        ],
        nguon: "Câu hỏi thường gặp, mục Thời hạn",
      },
      {
        hoi: "Chuyển hồ sơ cho cán bộ khác?",
        buoc: [["nut-1", "Chọn hồ sơ, bấm Chuyển xử lý rồi chọn cán bộ nhận"]],
        nguon: "Hướng dẫn sử dụng, mục 2.4",
      },
    ],
  },

  "ban-le": {
    url: "banhang.cuahangban.vn",
    tenPhanMem: "Quản lý bán hàng",
    menu: ["Tổng quan", "Bán hàng", "Sản phẩm", "Khuyến mãi", "Khách hàng", "Báo cáo"],
    menuMo: "Khuyến mãi",
    the: ["Đang chạy", "Sắp tới", "Đã kết thúc"],
    oTim: "Tìm tên chương trình",
    nut: ["Sắp hết lượt", "Sao chép", "Tạo khuyến mãi"],
    cot: ["Mã", "Chương trình", "Còn lượt", "Áp dụng"],
    dong: [
      { o: ["KM-018", "Giảm 10% hoá đơn từ 500k", "312", "Mọi chi nhánh"] },
      { o: ["KM-021", "Mua 2 tặng 1 nước suối", "8", "Chi nhánh Quận 3"], canhBao: true },
      { o: ["KM-024", "Đồng giá 49k đồ gia dụng", "1.050", "Mọi chi nhánh"] },
      { o: ["KM-027", "Tặng túi vải đơn từ 300k", "5", "Chi nhánh Thủ Đức"], canhBao: true },
      { o: ["KM-030", "Giảm 15% thành viên Vàng", "640", "Mọi chi nhánh"] },
      { o: ["KM-033", "Combo bữa sáng 25k", "220", "Chi nhánh Quận 1"] },
      { o: ["KM-035", "Freeship đơn online", "980", "Online"] },
    ],
    cauHoi: [
      {
        hoi: "Tạo khuyến mãi giảm 10%?",
        buoc: [
          ["menu", "Mở mục Khuyến mãi ở menu trái"],
          ["the-0", "Ở thẻ Đang chạy"],
          ["nut-2", "Bấm Tạo khuyến mãi, chọn Giảm theo % rồi nhập 10"],
        ],
        nguon: "Hướng dẫn sử dụng, mục 7.1",
      },
      {
        hoi: "Chương trình nào sắp hết lượt?",
        buoc: [
          ["the-0", "Mở thẻ Đang chạy"],
          ["nut-0", "Bấm lọc Sắp hết lượt, số đỏ là còn dưới 10 lượt"],
        ],
        nguon: "Câu hỏi thường gặp, mục Khuyến mãi",
      },
      {
        hoi: "Chạy lại khuyến mãi cũ?",
        buoc: [
          ["the-2", "Chọn thẻ Đã kết thúc"],
          ["nut-1", "Chọn chương trình, bấm Sao chép rồi đổi ngày chạy"],
        ],
        nguon: "Hướng dẫn sử dụng, mục 7.4",
      },
    ],
  },

  "giao-duc": {
    url: "daotao.truongban.edu.vn",
    tenPhanMem: "Quản lý đào tạo",
    menu: ["Tổng quan", "Lớp học", "Điểm", "Lịch học", "Học viên", "Báo cáo"],
    menuMo: "Điểm",
    the: ["Giữa kỳ", "Cuối kỳ", "Tổng kết"],
    oTim: "Tìm lớp hoặc học viên",
    nut: ["Chưa đạt", "Nhập từ Excel", "Nhập điểm"],
    cot: ["Mã HV", "Học viên", "Điểm", "Lớp"],
    dong: [
      { o: ["HV-3102", "Vũ Ngọc Anh", "8,5", "Tin học VP 01"] },
      { o: ["HV-3115", "Hoàng Minh Đức", "4,0", "Tin học VP 01"], canhBao: true },
      { o: ["HV-3121", "Phan Thảo My", "7,0", "Tiếng Anh B1"] },
      { o: ["HV-3128", "Kim Gia Huy", "9,0", "Tiếng Anh B1"] },
      { o: ["HV-3134", "Dương Bảo Ngọc", "3,5", "Kế toán 02"], canhBao: true },
      { o: ["HV-3140", "Tôn Thất Long", "6,5", "Kế toán 02"] },
      { o: ["HV-3147", "La Thị Quỳnh", "8,0", "Tin học VP 02"] },
    ],
    cauHoi: [
      {
        hoi: "Nhập điểm cuối kỳ thế nào?",
        buoc: [
          ["menu", "Mở mục Điểm ở menu trái"],
          ["the-1", "Chọn thẻ Cuối kỳ"],
          ["nut-2", "Bấm Nhập điểm, chọn lớp rồi điền từng học viên"],
        ],
        nguon: "Hướng dẫn giảng viên, mục 3.2",
      },
      {
        hoi: "Xem học viên chưa đạt?",
        buoc: [
          ["the-0", "Mở thẻ Giữa kỳ"],
          ["nut-0", "Bấm lọc Chưa đạt, điểm đỏ là dưới 5"],
        ],
        nguon: "Câu hỏi thường gặp, mục Điểm",
      },
      {
        hoi: "Nhập điểm từ file Excel?",
        buoc: [["nut-1", "Bấm Nhập từ Excel, tải file mẫu về điền rồi tải lên"]],
        nguon: "Hướng dẫn giảng viên, mục 3.5",
      },
    ],
  },
};
