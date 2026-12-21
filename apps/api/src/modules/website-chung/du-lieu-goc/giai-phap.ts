import type { GiaiPhap } from "@kiosk-ai/shared/types";
import { VIDEO_GIAI_PHAP } from "@kiosk-ai/shared/data";

/** Sáu giải pháp: bản nạp lần đầu vào MongoDB (sau đó sửa ở quản trị, Trang > Giải pháp). Thứ tự ở đây là thứ tự lúc nạp. */
export const DS_GIAI_PHAP: GiaiPhap[] = [
  {
    slug: "tro-ly-ai-trong-phan-mem",
    video: VIDEO_GIAI_PHAP.troLy,
    bieuTuong: "chat",
    nhan: "Trong phần mềm",
    tieuDe: "Trợ lý trong website, phần mềm",
    moTaNgan:
      "Học từ hướng dẫn sử dụng, file Word, PDF, video. Gắn vào bằng một dòng mã, biết người dùng đang mở màn hình nào.",
    noiDung: [
      "Người dùng hỏi cách làm, trợ lý chỉ từng bước và khoanh đúng nút trên màn hình.",
      "Trả lời dựa trên tài liệu của bạn, ghi rõ nguồn.",
    ],
    // Có ảnh thì thêm: anh: "/images/giai-phap/tro-ly.webp" (chạy pnpm webp trước).
    anhNho: "/images/demo/huan-luyen.webp",
    anhNen: "/images/demo/van-hanh.webp",
    moTaAnhNen: "Người dùng thao tác phần mềm quản lý có biểu đồ trên máy tính xách tay",
    ten: "Trợ lý AI trong phần mềm",
    tomTat: "Hỏi cách làm, AI chỉ đúng nút cần bấm.",
    loiIch: "Người dùng hỏi cách làm, AI chỉ đúng nút cần bấm",
    gioiThieu:
      "Trợ lý gắn vào website hoặc phần mềm bạn đang dùng. Người dùng gõ câu hỏi, AI đọc tài liệu hướng dẫn, trả lời từng bước và khoanh đúng chỗ trên màn hình.",
    phuHop: ["Phần mềm kho, bán hàng nhiều màn hình", "Nhân viên mới hỏi đi hỏi lại một việc", "Hướng dẫn sử dụng dài, ít người đọc"],
    nhanDuoc: ["Khung chat theo màu, logo của bạn", "Câu trả lời ghi rõ trang tài liệu", "Báo cáo câu hỏi nhiều nhất mỗi tuần"],
    viDu: [
      {
        nganh: "Công ty làm phần mềm quản lý kho",
        tinhHuong: "Khách hàng mới hay gọi tổng đài hỏi cách tạo phiếu xuất, kiểm kê, in tem mã vạch. Tổng đài bận cả ngày với những câu giống nhau.",
        aiLam: "Trợ lý gắn trong phần mềm đọc hướng dẫn sử dụng, trả lời từng bước và khoanh đúng nút trên màn hình người dùng đang mở.",
      },
      {
        nganh: "Chuỗi cửa hàng dùng phần mềm bán hàng",
        tinhHuong: "Thu ngân mới chưa nhớ cách đổi trả hàng, áp mã giảm giá, gộp hoá đơn. Khách đứng chờ trong lúc nhân viên gọi hỏi quản lý.",
        aiLam: "Nhân viên gõ câu hỏi ngay trong màn hình bán hàng, AI chỉ đúng thao tác theo quy định riêng của chuỗi.",
      },
    ],
  },
  {
    slug: "chatbot-da-kenh",
    video: VIDEO_GIAI_PHAP.chatbot,
    bieuTuong: "kenh",
    nhan: "Trên mọi kênh",
    tieuDe: "Chatbot đa kênh cho website, Zalo, Messenger",
    moTaNgan: "Trả lời khách trên website, Zalo OA và Messenger từ cùng một kho kiến thức, câu khó thì chuyển cho nhân viên.",
    noiDung: [
      "Bạn cập nhật kiến thức ở một nơi, mọi kênh trả lời giống nhau.",
      "Khách cần gặp người thật thì chatbot chuyển cho nhân viên trực, kèm tóm tắt cuộc trò chuyện.",
    ],
    anhNho: "/images/demo/chatbot.webp",
    anhNen: "/images/demo/dien-thoai.webp",
    moTaAnhNen: "Tay cầm điện thoại nhắn tin bên máy tính xách tay",
    ten: "Chatbot đa kênh",
    tomTat: "Website, Zalo, Messenger dùng chung một kho kiến thức.",
    loiIch: "Một kho kiến thức, trả lời khách trên mọi kênh",
    gioiThieu:
      "Chatbot trả lời khách trên website, Zalo OA và Messenger từ cùng một nguồn kiến thức. Câu khó thì chuyển cho nhân viên, kèm tóm tắt cuộc trò chuyện để khỏi hỏi lại.",
    phuHop: ["Shop online bị hỏi giá, size, phí ship", "Phòng khám nhận đặt lịch qua Zalo", "Tin nhắn dồn về tối, ít người trực"],
    nhanDuoc: ["Một nơi cập nhật giá, chính sách", "Chuyển nhân viên kèm tóm tắt hội thoại", "Lịch sử chat từng khách để tra lại"],
    viDu: [
      {
        nganh: "Shop thời trang bán online",
        tinhHuong: "Mỗi tối có hàng trăm tin nhắn hỏi còn size không, có màu nào, phí ship bao nhiêu, trong khi chỉ hai người trực.",
        aiLam: "Chatbot trả lời trên website, Zalo OA và Messenger từ cùng bảng giá, tồn kho. Khách cần đổi trả thì chuyển nhân viên kèm mã đơn.",
      },
      {
        nganh: "Phòng khám nha khoa",
        tinhHuong: "Khách nhắn hỏi giá niềng răng, giờ làm việc và xin đặt lịch cả ngoài giờ, lễ tân sáng hôm sau mới trả lời được.",
        aiLam: "Chatbot trả lời bảng giá, giờ mở cửa, ghi nhận lịch hẹn mong muốn và báo lễ tân xác nhận khi vào ca.",
      },
    ],
  },
  {
    slug: "kiosk-ai-tu-phuc-vu",
    video: VIDEO_GIAI_PHAP.kiosk,
    bieuTuong: "kiosk",
    nhan: "Tại sảnh chờ",
    tieuDe: "Kiosk AI tự phục vụ",
    moTaNgan:
      "Hiểu tiếng Việt nói và gõ, đọc CCCD gắn chip, in phiếu số thứ tự cho sảnh bệnh viện, ngân hàng, trung tâm hành chính.",
    noiDung: ["Phần cứng và phần mềm trọn gói.", "Nghe tiếng Việt, đọc CCCD, in phiếu."],
    anhNho: "/images/demo/man-cham.webp",
    anhNen: "/images/cuahang.webp",
    moTaAnhNen: "Nhân viên đứng quầy phục vụ khách đang chờ",
    ten: "Kiosk AI tự phục vụ",
    tomTat: "Nghe tiếng Việt, đọc CCCD, in số thứ tự.",
    loiIch: "Quầy tự phục vụ nghe được tiếng Việt, in phiếu tại chỗ",
    gioiThieu:
      "Trọn gói phần cứng và phần mềm cho sảnh bệnh viện, ngân hàng, bộ phận một cửa. Người dân nói hoặc chạm để chọn thủ tục, kiosk đọc CCCD, hướng dẫn hồ sơ và in số thứ tự.",
    phuHop: ["Sảnh bệnh viện đông người chờ hỏi", "Bộ phận một cửa nhiều loại thủ tục", "Chi nhánh ngân hàng cần chia quầy"],
    nhanDuoc: ["Kiosk lắp đặt, bảo hành tại chỗ", "Đọc CCCD gắn chip, in số thứ tự", "Nối với hệ thống xếp hàng đang dùng"],
    viDu: [
      {
        nganh: "Bệnh viện đa khoa",
        tinhHuong: "Người bệnh xếp hàng ở quầy hướng dẫn chỉ để hỏi khám ở khoa nào, đi phòng nào, có dùng được bảo hiểm y tế không.",
        aiLam: "Kiosk nghe người bệnh nói, đọc CCCD và kiểm tra thẻ BHYT, hướng dẫn chọn khoa theo danh mục của bệnh viện rồi in số thứ tự kèm số phòng.",
      },
      {
        nganh: "Bộ phận một cửa cấp phường",
        tinhHuong: "Người dân hay mang thiếu giấy tờ, phải về lấy rồi quay lại xếp hàng từ đầu.",
        aiLam: "Kiosk hỏi người dân cần làm thủ tục gì, liệt kê giấy tờ cần có, in phiếu số thứ tự đúng quầy phụ trách.",
      },
    ],
  },
  {
    slug: "ai-doc-chung-tu",
    video: VIDEO_GIAI_PHAP.chungTu,
    bieuTuong: "chungtu",
    nhan: "Phòng kế toán, kho",
    tieuDe: "AI đọc chứng từ, điền sẵn vào phần mềm",
    moTaNgan:
      "Đọc hoá đơn, phiếu nhập, hợp đồng bản chụp hay bản quét, rồi điền vào ERP, phần mềm kế toán. Người dùng chỉ việc duyệt.",
    noiDung: [
      "Nhận ảnh chụp hoá đơn, căn thẳng, làm rõ ảnh.",
      "Đọc và điền từng trường, người dùng duyệt rồi lưu vào ERP.",
    ],
    anhNho: "/images/demo/ghi-tai-lieu.webp",
    anhNen: "/images/demo/trao-doi.webp",
    moTaAnhNen: "Hai người dò từng con số trên giấy tờ bên máy tính xách tay",
    ten: "AI đọc chứng từ",
    tomTat: "Hoá đơn, phiếu nhập được điền sẵn vào phần mềm.",
    loiIch: "Chụp hoá đơn, AI điền sẵn vào phần mềm kế toán",
    gioiThieu:
      "AI đọc hoá đơn, phiếu nhập, hợp đồng, tách số liệu và điền vào ERP hoặc phần mềm kế toán. Nhân viên chỉ kiểm lại những ô AI đánh dấu và bấm duyệt.",
    phuHop: ["Kế toán nhập vài trăm hoá đơn mỗi tháng", "Kho nhận phiếu giao hàng viết tay", "Hay gõ sai số tiền, mã số thuế"],
    nhanDuoc: ["Đọc ảnh chụp điện thoại và bản quét", "Ô AI chưa chắc được tô vàng để kiểm", "Đẩy thẳng vào ERP, phần mềm kế toán"],
    viDu: [
      {
        nganh: "Phòng kế toán công ty thương mại",
        tinhHuong: "Mỗi tháng nhập tay vài trăm hoá đơn đầu vào, cuối tháng dồn việc, gõ nhầm một số là lệch cả bảng kê.",
        aiLam: "Kế toán chụp hoặc quét hoá đơn, AI đọc số hoá đơn, mã số thuế, từng dòng hàng và điền sẵn. Người dùng chỉ kiểm các ô tô vàng rồi bấm duyệt.",
      },
      {
        nganh: "Kho của công ty phân phối",
        tinhHuong: "Phiếu giao hàng của mỗi nhà cung cấp một mẫu, có phiếu viết tay, thủ kho phải gõ lại từng mã hàng.",
        aiLam: "Thủ kho chụp phiếu bằng điện thoại, AI tách mã hàng, số lượng và tạo sẵn phiếu nhập nháp trong ERP.",
      },
    ],
  },
  {
    slug: "tu-dong-hoa-quy-trinh",
    video: VIDEO_GIAI_PHAP.quyTrinh,
    bieuTuong: "vong",
    nhan: "Phòng vận hành",
    tieuDe: "Tự động hoá quy trình bằng AI",
    moTaNgan: "AI đọc email, phiếu yêu cầu, đơn từ, gắn loại, tóm tắt rồi chuyển cho đúng phòng ban theo quy tắc của bạn.",
    noiDung: [
      "Email, phiếu yêu cầu, đơn từ đi vào một chỗ, AI đọc nội dung và gắn loại.",
      "Người nhận việc thấy ngay bản tóm tắt ngắn và hạn xử lý.",
    ],
    anhNho: "/images/demo/so-do-bang.webp",
    anhNen: "/images/demo/so-do-bang.webp",
    moTaAnhNen: "Sơ đồ các bước công việc vẽ tay trên bảng trắng",
    ten: "Tự động hoá quy trình",
    tomTat: "Phân loại yêu cầu, tóm tắt, chuyển đúng người.",
    loiIch: "AI phân loại yêu cầu và chuyển đúng người xử lý",
    gioiThieu:
      "Email, phiếu yêu cầu, đơn từ đi vào một chỗ. AI đọc nội dung, gắn loại, tóm tắt rồi chuyển cho đúng phòng ban theo quy tắc của bạn.",
    phuHop: ["Hộp thư chung lẫn đơn hàng, khiếu nại", "Đơn đến từ email, Zalo, điện thoại", "Sáng nào cũng mất giờ đầu để chia việc"],
    nhanDuoc: ["Quy tắc chia việc theo phòng ban", "Tóm tắt ba dòng cho người nhận việc", "Nhắc hạn, báo cáo việc tồn mỗi tuần"],
    viDu: [
      {
        nganh: "Công ty phân phối hàng tiêu dùng",
        tinhHuong: "Hộp thư chung nhận lẫn đơn đặt hàng, báo giao thiếu, yêu cầu báo giá. Sáng nào cũng mất cả giờ đọc và chia việc, thư khiếu nại có khi bị sót.",
        aiLam: "AI đọc từng email, gắn loại, tóm tắt ba dòng và chuyển cho kho, kinh doanh hay chăm sóc khách hàng theo quy tắc đã đặt.",
      },
      {
        nganh: "Phòng hành chính nhân sự",
        tinhHuong: "Đơn nghỉ phép, đề nghị mua sắm, báo hỏng thiết bị gửi qua nhiều kênh khác nhau, không ai biết việc nào đang chờ ai.",
        aiLam: "Mọi yêu cầu đi vào một chỗ, AI phân loại, giao người duyệt và nhắc khi sắp quá hạn.",
      },
    ],
  },
  {
    slug: "ai-rieng-tren-du-lieu-rieng",
    video: VIDEO_GIAI_PHAP.aiRieng,
    bieuTuong: "dulieu",
    nhan: "Máy chủ riêng",
    tieuDe: "AI riêng trên dữ liệu riêng",
    moTaNgan: "AI học từ quy trình, văn bản, cơ sở dữ liệu nội bộ, chạy trên cloud đặt tại Việt Nam hoặc máy chủ của bạn.",
    noiDung: [
      "AI học từ tài liệu nội bộ, trả lời đúng nghiệp vụ của đơn vị bạn.",
      "Chọn gói xây riêng thì bạn sở hữu mã nguồn và tự vận hành được.",
    ],
    anhNho: "/images/demo/vi-mach.webp",
    anhNen: "/images/demo/ky-su-ai.webp",
    moTaAnhNen: "Kỹ sư làm việc với dòng lệnh trên màn hình lớn",
    ten: "AI riêng trên dữ liệu riêng",
    tomTat: "Chạy trên cloud Việt Nam hoặc máy chủ của bạn.",
    loiIch: "AI học từ tài liệu nội bộ, chạy trên máy chủ của bạn",
    gioiThieu:
      "Dành cho đơn vị cần giữ dữ liệu chặt: AI học từ quy trình, văn bản, cơ sở dữ liệu nội bộ và chạy trên cloud đặt tại Việt Nam hoặc máy chủ riêng. Chọn gói xây riêng thì bạn sở hữu mã nguồn.",
    phuHop: ["Ngân hàng, bệnh viện cần giữ dữ liệu", "Quy chế nội bộ dày, AI chung trả lời sai", "Muốn tự vận hành, sở hữu mã nguồn"],
    nhanDuoc: ["Chạy on-premise hoặc cloud Việt Nam", "Phân quyền theo phòng ban, tài khoản", "Mã nguồn và tài liệu vận hành"],
    viDu: [
      {
        nganh: "Ngân hàng, công ty tài chính",
        tinhHuong: "Nhân viên cần tra quy chế, biểu phí nội bộ mỗi ngày, nhưng dữ liệu không được gửi ra dịch vụ AI bên ngoài.",
        aiLam: "Mô hình chạy trên máy chủ của đơn vị, học từ văn bản nội bộ và chỉ trả lời trong phạm vi quyền của từng tài khoản.",
      },
      {
        nganh: "Nhà máy sản xuất",
        tinhHuong: "Quy trình vận hành máy, tiêu chuẩn chất lượng nằm rải rác trong hàng nghìn tệp, kỹ sư mới mất nhiều ngày mới tìm quen.",
        aiLam: "AI học toàn bộ tài liệu kỹ thuật, kỹ sư hỏi bằng tiếng Việt và nhận câu trả lời kèm tên tệp gốc để mở ra đối chiếu.",
      },
    ],
  },
];
