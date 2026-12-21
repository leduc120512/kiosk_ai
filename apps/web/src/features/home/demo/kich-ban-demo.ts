import { chu } from "@/lib/chu";

/*
 * Kịch bản demo trợ lý ở hero, mỗi ngành một phần mềm mẫu. Đây là dữ liệu MINH HOẠ của giao diện
 * (không phải nội dung nghiệp vụ), khoá theo id ngành nghề trong dữ liệu trang chủ (NganhNghe.id).
 * Thêm ngành: thêm một mục vào layKichBanDemo() với khoá trùng id ngành.
 * Chữ bọc chu() để sửa được ở quản trị, nên đây là hàm, gọi lúc dựng giao diện (không gọi ở đầu module).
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

export function layKichBanDemo(): Record<string, KichBanDemo> {
  return {
    "san-xuat": {
      url: "quanlykho.congtyban.vn",
      tenPhanMem: chu("Quản lý kho"),
      menu: [chu("Tổng quan"), chu("Đơn hàng"), chu("Kho hàng"), chu("Khách hàng"), chu("Báo cáo"), chu("Cài đặt")],
      menuMo: chu("Kho hàng"),
      the: [chu("Tồn kho"), chu("Phiếu nhập"), chu("Phiếu xuất")],
      oTim: chu("Tìm mã hoặc tên hàng"),
      nut: [chu("Sắp hết hàng"), chu("Xuất Excel"), chu("Tạo phiếu")],
      cot: [chu("Mã"), chu("Tên hàng"), chu("Tồn"), chu("Đơn vị")],
      dong: [
        { o: ["HH-0112", chu("Ống nhựa PVC phi 21"), "1.240", "m"] },
        { o: ["HH-0157", chu("Xi măng PCB40"), "86", chu("bao")] },
        { o: ["HH-0203", chu("Sơn lót chống kiềm 18L"), "4", chu("thùng")], canhBao: true },
        { o: ["HH-0219", chu("Dây điện đôi 2x1.5"), "3.500", "m"] },
        { o: ["HH-0288", chu("Vít bắn tôn 5cm"), "12", chu("hộp")] },
        { o: ["HH-0301", chu("Gạch ốp 30x60"), "640", "m²"] },
        { o: ["HH-0342", chu("Keo dán gạch 25kg"), "2", chu("bao")], canhBao: true },
      ],
      cauHoi: [
        {
          hoi: chu("Tạo phiếu xuất kho thế nào?"),
          buoc: [
            ["menu", chu("Mở mục Kho hàng ở menu trái")],
            ["the-2", chu("Chọn thẻ Phiếu xuất")],
            ["nut-2", chu("Bấm Tạo phiếu, chọn hàng, số lượng rồi Gửi duyệt")],
          ],
          nguon: chu("Hướng dẫn sử dụng, mục 4.2"),
        },
        {
          hoi: chu("Xem hàng sắp hết ở đâu?"),
          buoc: [
            ["the-0", chu("Mở thẻ Tồn kho")],
            ["nut-0", chu("Bấm bộ lọc Sắp hết hàng, số đỏ là dưới mức tối thiểu")],
          ],
          nguon: chu("Câu hỏi thường gặp, mục Tồn kho"),
        },
        {
          hoi: chu("Xuất báo cáo tồn ra Excel"),
          buoc: [
            ["the-0", chu("Mở thẻ Tồn kho")],
            ["nut-1", chu("Bấm Xuất Excel, file tải về máy")],
          ],
          nguon: chu("Hướng dẫn sử dụng, mục 6.1"),
        },
      ],
    },

    "benh-vien": {
      url: "his.benhvienban.vn",
      tenPhanMem: chu("Quản lý khám bệnh"),
      menu: [chu("Tổng quan"), chu("Tiếp đón"), chu("Lịch hẹn"), chu("Khám bệnh"), chu("Viện phí"), chu("Báo cáo")],
      menuMo: chu("Lịch hẹn"),
      the: [chu("Hôm nay"), chu("Tái khám"), chu("Đã huỷ")],
      oTim: chu("Tìm tên hoặc mã bệnh nhân"),
      nut: [chu("Chưa đến"), chu("Gửi SMS nhắc"), chu("Đặt lịch")],
      cot: [chu("Mã BN"), chu("Bệnh nhân"), chu("Giờ hẹn"), chu("Khoa")],
      dong: [
        { o: ["BN-2041", chu("Nguyễn Thị Lan"), "07:30", chu("Nội tổng quát")], canhBao: true },
        { o: ["BN-2057", chu("Trần Văn Hùng"), "08:15", chu("Tim mạch")] },
        { o: ["BN-2063", chu("Lê Minh Châu"), "08:40", chu("Nhi")] },
        { o: ["BN-2078", chu("Phạm Thu Trang"), "09:00", chu("Sản phụ khoa")] },
        { o: ["BN-2085", chu("Đặng Quốc Việt"), "07:45", chu("Cơ xương khớp")], canhBao: true },
        { o: ["BN-2092", chu("Bùi Hải Yến"), "09:30", chu("Da liễu")] },
        { o: ["BN-2104", chu("Võ Thành Nam"), "10:00", chu("Tai mũi họng")] },
      ],
      cauHoi: [
        {
          hoi: chu("Đặt lịch tái khám thế nào?"),
          buoc: [
            ["menu", chu("Mở mục Lịch hẹn ở menu trái")],
            ["the-1", chu("Chọn thẻ Tái khám")],
            ["nut-2", chu("Bấm Đặt lịch, chọn bác sĩ và giờ còn trống")],
          ],
          nguon: chu("Quy trình tiếp đón, mục 2.3"),
        },
        {
          hoi: chu("Nhắc bệnh nhân chưa đến?"),
          buoc: [
            ["nut-0", chu("Bấm lọc Chưa đến, giờ đỏ là đã quá hẹn")],
            ["nut-1", chu("Bấm Gửi SMS nhắc cho các bệnh nhân đã chọn")],
          ],
          nguon: chu("Câu hỏi thường gặp, mục Lịch hẹn"),
        },
        {
          hoi: chu("Xem lịch đã huỷ ở đâu?"),
          buoc: [["the-2", chu("Chọn thẻ Đã huỷ, mỗi lịch có ghi lý do huỷ")]],
          nguon: chu("Hướng dẫn sử dụng, mục 3.1"),
        },
      ],
    },

    "ngan-hang": {
      url: "crm.nganhangban.vn",
      tenPhanMem: chu("Chăm sóc khách hàng"),
      menu: [chu("Tổng quan"), chu("Khách hàng"), chu("Thẻ"), chu("Khoản vay"), chu("Giao dịch"), chu("Báo cáo")],
      menuMo: chu("Thẻ"),
      the: [chu("Đang hoạt động"), chu("Tạm khoá"), chu("Phát hành")],
      oTim: chu("Tìm số thẻ, CCCD hoặc tên"),
      nut: [chu("Sắp hết hạn"), chu("Khoá tạm"), chu("Phát hành thẻ")],
      cot: [chu("Số thẻ"), chu("Chủ thẻ"), chu("Hạn"), chu("Loại")],
      dong: [
        { o: ["4512 •••• 0931", chu("Phạm Quốc Bảo"), "08/28", chu("Ghi nợ")] },
        { o: ["5288 •••• 1174", chu("Đỗ Thu Hà"), "01/27", chu("Tín dụng")], canhBao: true },
        { o: ["4512 •••• 2208", chu("Lý Thanh Tùng"), "11/29", chu("Ghi nợ")] },
        { o: ["9704 •••• 5530", chu("Trịnh Mai Phương"), "02/27", chu("Nội địa")], canhBao: true },
        { o: ["5288 •••• 7712", chu("Cao Minh Khôi"), "06/30", chu("Tín dụng")] },
        { o: ["4512 •••• 8046", chu("Hồ Ngọc Diệp"), "09/28", chu("Ghi nợ")] },
        { o: ["9704 •••• 3319", chu("Mai Văn Lực"), "12/29", chu("Nội địa")] },
      ],
      cauHoi: [
        {
          hoi: chu("Khoá thẻ tạm thời cho khách?"),
          buoc: [
            ["menu", chu("Mở mục Thẻ ở menu trái")],
            ["the-0", chu("Ở thẻ Đang hoạt động, tìm theo số CCCD của khách")],
            ["nut-1", chu("Bấm Khoá tạm, chọn lý do Mất thẻ")],
          ],
          nguon: chu("Quy trình nghiệp vụ thẻ, mục 5.1"),
        },
        {
          hoi: chu("Thẻ nào sắp hết hạn?"),
          buoc: [
            ["the-0", chu("Mở thẻ Đang hoạt động")],
            ["nut-0", chu("Bấm lọc Sắp hết hạn, hạn đỏ là còn dưới 60 ngày")],
          ],
          nguon: chu("Câu hỏi thường gặp, mục Thẻ"),
        },
        {
          hoi: chu("Phát hành lại thẻ bị hỏng?"),
          buoc: [
            ["the-2", chu("Chọn thẻ Phát hành")],
            ["nut-2", chu("Bấm Phát hành thẻ, chọn lý do Thẻ hỏng")],
          ],
          nguon: chu("Quy trình nghiệp vụ thẻ, mục 6.2"),
        },
      ],
    },

    "hanh-chinh": {
      url: "motcua.phuongban.gov.vn",
      tenPhanMem: chu("Một cửa điện tử"),
      menu: [chu("Tổng quan"), chu("Tiếp nhận"), chu("Hồ sơ"), chu("Trả kết quả"), chu("Thống kê"), chu("Cài đặt")],
      menuMo: chu("Hồ sơ"),
      the: [chu("Đang xử lý"), chu("Quá hạn"), chu("Đã trả")],
      oTim: chu("Tìm mã hồ sơ hoặc tên công dân"),
      nut: [chu("Sắp đến hạn"), chu("Chuyển xử lý"), chu("Tiếp nhận")],
      cot: [chu("Mã hồ sơ"), chu("Thủ tục"), chu("Còn lại"), chu("Người nộp")],
      dong: [
        { o: ["HS-10421", chu("Đăng ký khai sinh"), chu("3 ngày"), chu("Ngô Văn Tài")] },
        { o: ["HS-10437", chu("Chứng thực bản sao"), chu("Hôm nay"), chu("Lương Thị Hoa")], canhBao: true },
        { o: ["HS-10452", chu("Đăng ký tạm trú"), chu("5 ngày"), chu("Kiều Minh Tâm")] },
        { o: ["HS-10468", chu("Xác nhận tình trạng hôn nhân"), chu("2 ngày"), chu("Tạ Quang Huy")] },
        { o: ["HS-10473", chu("Đăng ký kết hôn"), chu("Hôm nay"), chu("Đinh Thị Mến")], canhBao: true },
        { o: ["HS-10489", chu("Cấp bản sao trích lục"), chu("4 ngày"), chu("Châu Văn Lộc")] },
        { o: ["HS-10495", chu("Đăng ký khai tử"), chu("6 ngày"), chu("Lâm Thị Bích")] },
      ],
      cauHoi: [
        {
          hoi: chu("Tiếp nhận hồ sơ mới thế nào?"),
          buoc: [
            ["menu", chu("Mở mục Hồ sơ ở menu trái")],
            ["the-0", chu("Chọn thẻ Đang xử lý")],
            ["nut-2", chu("Bấm Tiếp nhận, quét CCCD gắn chip để tự điền thông tin")],
          ],
          nguon: chu("Quy trình một cửa, mục 1.2"),
        },
        {
          hoi: chu("Hồ sơ nào sắp trễ hạn?"),
          buoc: [
            ["the-0", chu("Mở thẻ Đang xử lý")],
            ["nut-0", chu("Bấm lọc Sắp đến hạn, chữ đỏ là phải trả trong hôm nay")],
          ],
          nguon: chu("Câu hỏi thường gặp, mục Thời hạn"),
        },
        {
          hoi: chu("Chuyển hồ sơ cho cán bộ khác?"),
          buoc: [["nut-1", chu("Chọn hồ sơ, bấm Chuyển xử lý rồi chọn cán bộ nhận")]],
          nguon: chu("Hướng dẫn sử dụng, mục 2.4"),
        },
      ],
    },

    "ban-le": {
      url: "banhang.cuahangban.vn",
      tenPhanMem: chu("Quản lý bán hàng"),
      menu: [chu("Tổng quan"), chu("Bán hàng"), chu("Sản phẩm"), chu("Khuyến mãi"), chu("Khách hàng"), chu("Báo cáo")],
      menuMo: chu("Khuyến mãi"),
      the: [chu("Đang chạy"), chu("Sắp tới"), chu("Đã kết thúc")],
      oTim: chu("Tìm tên chương trình"),
      nut: [chu("Sắp hết lượt"), chu("Sao chép"), chu("Tạo khuyến mãi")],
      cot: [chu("Mã"), chu("Chương trình"), chu("Còn lượt"), chu("Áp dụng")],
      dong: [
        { o: ["KM-018", chu("Giảm 10% hoá đơn từ 500k"), "312", chu("Mọi chi nhánh")] },
        { o: ["KM-021", chu("Mua 2 tặng 1 nước suối"), "8", chu("Chi nhánh Quận 3")], canhBao: true },
        { o: ["KM-024", chu("Đồng giá 49k đồ gia dụng"), "1.050", chu("Mọi chi nhánh")] },
        { o: ["KM-027", chu("Tặng túi vải đơn từ 300k"), "5", chu("Chi nhánh Thủ Đức")], canhBao: true },
        { o: ["KM-030", chu("Giảm 15% thành viên Vàng"), "640", chu("Mọi chi nhánh")] },
        { o: ["KM-033", chu("Combo bữa sáng 25k"), "220", chu("Chi nhánh Quận 1")] },
        { o: ["KM-035", chu("Freeship đơn online"), "980", "Online"] },
      ],
      cauHoi: [
        {
          hoi: chu("Tạo khuyến mãi giảm 10%?"),
          buoc: [
            ["menu", chu("Mở mục Khuyến mãi ở menu trái")],
            ["the-0", chu("Ở thẻ Đang chạy")],
            ["nut-2", chu("Bấm Tạo khuyến mãi, chọn Giảm theo % rồi nhập 10")],
          ],
          nguon: chu("Hướng dẫn sử dụng, mục 7.1"),
        },
        {
          hoi: chu("Chương trình nào sắp hết lượt?"),
          buoc: [
            ["the-0", chu("Mở thẻ Đang chạy")],
            ["nut-0", chu("Bấm lọc Sắp hết lượt, số đỏ là còn dưới 10 lượt")],
          ],
          nguon: chu("Câu hỏi thường gặp, mục Khuyến mãi"),
        },
        {
          hoi: chu("Chạy lại khuyến mãi cũ?"),
          buoc: [
            ["the-2", chu("Chọn thẻ Đã kết thúc")],
            ["nut-1", chu("Chọn chương trình, bấm Sao chép rồi đổi ngày chạy")],
          ],
          nguon: chu("Hướng dẫn sử dụng, mục 7.4"),
        },
      ],
    },

    "giao-duc": {
      url: "daotao.truongban.edu.vn",
      tenPhanMem: chu("Quản lý đào tạo"),
      menu: [chu("Tổng quan"), chu("Lớp học"), chu("Điểm"), chu("Lịch học"), chu("Học viên"), chu("Báo cáo")],
      menuMo: chu("Điểm"),
      the: [chu("Giữa kỳ"), chu("Cuối kỳ"), chu("Tổng kết")],
      oTim: chu("Tìm lớp hoặc học viên"),
      nut: [chu("Chưa đạt"), chu("Nhập từ Excel"), chu("Nhập điểm")],
      cot: [chu("Mã HV"), chu("Học viên"), chu("Điểm"), chu("Lớp")],
      dong: [
        { o: ["HV-3102", chu("Vũ Ngọc Anh"), "8,5", chu("Tin học VP 01")] },
        { o: ["HV-3115", chu("Hoàng Minh Đức"), "4,0", chu("Tin học VP 01")], canhBao: true },
        { o: ["HV-3121", chu("Phan Thảo My"), "7,0", chu("Tiếng Anh B1")] },
        { o: ["HV-3128", chu("Kim Gia Huy"), "9,0", chu("Tiếng Anh B1")] },
        { o: ["HV-3134", chu("Dương Bảo Ngọc"), "3,5", chu("Kế toán 02")], canhBao: true },
        { o: ["HV-3140", chu("Tôn Thất Long"), "6,5", chu("Kế toán 02")] },
        { o: ["HV-3147", chu("La Thị Quỳnh"), "8,0", chu("Tin học VP 02")] },
      ],
      cauHoi: [
        {
          hoi: chu("Nhập điểm cuối kỳ thế nào?"),
          buoc: [
            ["menu", chu("Mở mục Điểm ở menu trái")],
            ["the-1", chu("Chọn thẻ Cuối kỳ")],
            ["nut-2", chu("Bấm Nhập điểm, chọn lớp rồi điền từng học viên")],
          ],
          nguon: chu("Hướng dẫn giảng viên, mục 3.2"),
        },
        {
          hoi: chu("Xem học viên chưa đạt?"),
          buoc: [
            ["the-0", chu("Mở thẻ Giữa kỳ")],
            ["nut-0", chu("Bấm lọc Chưa đạt, điểm đỏ là dưới 5")],
          ],
          nguon: chu("Câu hỏi thường gặp, mục Điểm"),
        },
        {
          hoi: chu("Nhập điểm từ file Excel?"),
          buoc: [["nut-1", chu("Bấm Nhập từ Excel, tải file mẫu về điền rồi tải lên")]],
          nguon: chu("Hướng dẫn giảng viên, mục 3.5"),
        },
      ],
    },
  };
}
