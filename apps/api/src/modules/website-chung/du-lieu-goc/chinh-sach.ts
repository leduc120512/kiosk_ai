import type { ChinhSach } from "@kiosk-ai/shared/types";
import { CAU_HINH_SITE } from "@kiosk-ai/shared/data";
import { coGiaTri } from "@kiosk-ai/shared/utils";

const { lienHe } = CAU_HINH_SITE;

/** Thông tin công ty lấy từ CAU_HINH_SITE.lienHe: điền ở site.ts là 7 trang tự đổi. Chưa điền thì hiện chỗ chờ chốt. */
const hoacCho = (giaTri: string, tam = "Điền sau") => (coGiaTri(giaTri) ? giaTri : `[[${tam}]]`);

const HOTLINE = hoacCho(lienHe.hotline);
const EMAIL = hoacCho(lienHe.email);
const ZALO = hoacCho(lienHe.zalo);
const CONG_TY = hoacCho(lienHe.tenPhapLy, "Tên pháp lý công ty");
const CONG_TY_VA_MA_SO =
  lienHe.tenPhapLy && lienHe.maSoDoanhNghiep
    ? `${lienHe.tenPhapLy}, mã số doanh nghiệp ${lienHe.maSoDoanhNghiep}`
    : "[[tên pháp lý công ty, mã số doanh nghiệp]]";

/** "Thứ 7: 8h00 đến 12h00" thành { ngay: "Thứ 7", gio: "8h00 đến 12h00" }. */
const GIO_LAM_VIEC = lienHe.gioLamViec.map((dong) => {
  const [ngay = "", ...gio] = dong.split(": ");
  return { ngay, gio: gio.join(": ") };
});

/**
 * 7 trang chính sách, điều khoản ở footer, đúng thứ tự trong CAU_HINH_SITE.chinhSach.
 * Chữ trong [[ ]] là số liệu TẠM chờ chủ site chốt: chốt mục nào thì sửa số và bỏ ngoặc mục đó.
 * Trang nào còn [[ ]] thì chưa cho Google lập chỉ mục (conChoChot). Nội dung cần người rành luật xem trước khi đăng.
 */
export const DS_CHINH_SACH: ChinhSach[] = [
  {
    slug: "dieu-khoan-dich-vu",
    ten: "Điều khoản dịch vụ",
    chuNoi: "dịch vụ",
    moTa: "Những điều hai bên thống nhất khi bạn dùng trợ lý AI, chatbot, kiosk và AI đọc chứng từ của Kiosk AI.",
    seo: {
      tieuDe: "Điều khoản dịch vụ: quyền và trách nhiệm của hai bên",
      moTa: "Điều khoản khi dùng trợ lý AI, chatbot, kiosk và AI đọc chứng từ của Kiosk AI: phạm vi dịch vụ, trách nhiệm mỗi bên, quyền sở hữu, cách giải quyết khiếu nại.",
    },
    anh: "/images/demo/trao-doi.webp",
    moTaAnh: "Hai người ngồi bên máy tính xách tay, một người chỉ cách làm và ghi chú",
    apDungTu: "[[01/01/2027]]",
    capNhat: "2026-12-17",
    yChinh: [
      { hinh: "dulieu", tieuDe: "Dữ liệu là của bạn", moTa: "Tài liệu bạn đưa vào không đổi chủ" },
      { hinh: "kiemlai", tieuDe: "Cần người kiểm lại", moTa: "AI có thể trả lời chưa đúng" },
      { hinh: "hopdong", tieuDe: "Hợp đồng đi trước", moTa: "Hợp đồng ghi khác thì theo hợp đồng" },
    ],
    muc: [
      {
        ten: "Áp dụng cho ai",
        khoi: [
          {
            kieu: "doan",
            chu: `Điều khoản này áp dụng cho người xem website, đơn vị dùng thử và khách hàng ký hợp đồng với ${CONG_TY_VA_MA_SO}, sau đây gọi là Kiosk AI.`,
          },
          {
            kieu: "doan",
            chu: "Nếu hợp đồng hoặc báo giá hai bên đã ký có nội dung khác, nội dung trong hợp đồng và báo giá được ưu tiên.",
          },
        ],
      },
      {
        ten: "Các gói dịch vụ",
        khoi: [
          {
            kieu: "bang",
            cot: ["Gói", "Gồm có", "Chạy ở đâu", "Cách tính phí"],
            hang: [
              [
                { hinh: "qua", chu: "Dùng thử" },
                "1 trợ lý AI trên một website hoặc phần mềm",
                "Cloud tại Việt Nam",
                "Miễn phí khi chạy thử",
              ],
              [
                { hinh: "toanha", chu: "Doanh nghiệp" },
                "Nhiều trợ lý, chatbot đa kênh, kiosk, AI đọc chứng từ",
                "Cloud tại Việt Nam",
                "Theo số lượt hỏi, số kiosk",
              ],
              [{ hinh: "lop", chu: "Xây riêng" }, "Phiên bản AI riêng, tích hợp hệ thống nội bộ", "Máy chủ của bạn", "Theo dự án"],
            ],
          },
          { kieu: "doan", chu: "Phạm vi chi tiết, tiến độ và tiêu chí nghiệm thu ghi trong báo giá hoặc hợp đồng của từng khách hàng." },
        ],
      },
      {
        ten: "Trách nhiệm của mỗi bên",
        khoi: [
          {
            kieu: "so-sanh",
            ds: [
              {
                ten: "Kiosk AI",
                hinh: "robot",
                mau: "xanh",
                ds: [
                  "Cung cấp dịch vụ đúng phạm vi đã ký",
                  "Giữ bí mật tài liệu bạn gửi",
                  "Báo trước khi bảo trì có gián đoạn",
                  "Hỗ trợ, sửa lỗi theo {ho-tro-bao-hanh|chính sách hỗ trợ}",
                ],
              },
              {
                ten: "Khách hàng",
                hinh: "nguoi",
                mau: "xam",
                ds: [
                  "Có quyền sử dụng tài liệu đưa vào",
                  "Cập nhật tài liệu khi quy định đổi",
                  "Giữ mật khẩu, phân quyền đúng người",
                  "Thanh toán đúng hạn",
                ],
              },
            ],
          },
        ],
      },
      {
        ten: "Câu trả lời của AI",
        khoi: [
          {
            kieu: "hoi-dap",
            doan: [
              "Trợ lý trả lời dựa trên tài liệu bạn cung cấp và ghi rõ nguồn. Khi không chắc, trợ lý nói chưa có thông tin và chuyển cho nhân viên.",
              "Dù vậy, AI vẫn có thể hiểu sai câu hỏi hoặc đọc sai một ô trên chứng từ. Với việc liên quan đến tiền, sức khoẻ hay pháp lý, bạn cần có người kiểm tra trước khi quyết định.",
            ],
            tin: [
              { cua: "khach", chu: "Đổi hàng trong mấy ngày vậy?" },
              {
                cua: "ai",
                chu: "Trong 7 ngày kể từ khi nhận hàng, bạn mang theo hoá đơn nhé.",
                ghiChu: { hinh: "chungtu", chu: "Nguồn: Quy định đổi trả, trang 3" },
              },
              { cua: "khach", chu: "Có giao sang Lào không?" },
              {
                cua: "ai",
                chu: "Mình chưa có thông tin này, để mình chuyển cho nhân viên.",
                ghiChu: { hinh: "nguoi", chu: "Đã chuyển nhân viên trực" },
              },
            ],
          },
        ],
      },
      {
        ten: "Những việc không được làm",
        khoi: [
          {
            kieu: "khong-duoc",
            ds: [
              "Đưa vào hệ thống nội dung trái pháp luật hoặc xâm phạm quyền của người khác.",
              "Dò quét, tấn công, tìm cách vượt qua giới hạn truy cập.",
              "Dùng trợ lý để giả mạo người khác hoặc gửi tin hàng loạt khi người nhận chưa đồng ý.",
              "Bán lại hoặc cho bên khác dùng chung tài khoản khi chưa có thoả thuận.",
            ],
          },
        ],
      },
      {
        ten: "Quyền sở hữu",
        khoi: [
          {
            kieu: "so-sanh",
            ds: [
              {
                ten: "Thuộc về bạn",
                hinh: "dulieu",
                mau: "xanh",
                ds: [
                  "Tài liệu, dữ liệu bạn đưa vào",
                  "Kết quả AI tạo ra từ tài liệu của bạn",
                  "Mã nguồn gói Xây riêng, theo phạm vi ghi trong hợp đồng",
                ],
              },
              { ten: "Thuộc về Kiosk AI", hinh: "ma", mau: "xam", ds: ["Phần mềm và giao diện", "Tên gọi, logo, thương hiệu Kiosk AI"] },
            ],
          },
        ],
      },
      {
        ten: "Tạm ngưng và chấm dứt",
        khoi: [
          {
            kieu: "doan",
            chu: "Chúng tôi có thể tạm ngưng dịch vụ khi phí quá hạn trên [[15 ngày]], hoặc ngay lập tức nếu tài khoản đang gây hại cho hệ thống. Cách huỷ và mức hoàn tiền xem ở trang {huy-dich-vu-hoan-tien|Huỷ dịch vụ và hoàn tiền}.",
          },
        ],
      },
      {
        ten: "Giới hạn trách nhiệm",
        khoi: [
          {
            kieu: "doan",
            chu: "Tổng mức bồi thường của Kiosk AI không vượt quá [[phí dịch vụ bạn đã trả trong 12 tháng gần nhất]]. Giới hạn này không áp dụng cho thiệt hại do cố ý hoặc trường hợp pháp luật không cho phép giới hạn.",
          },
        ],
      },
      {
        ten: "Khiếu nại và tranh chấp",
        khoi: [
          {
            kieu: "cac-buoc",
            ds: [
              { hinh: "gui", tieuDe: "Gửi khiếu nại", moTa: `Qua email ${EMAIL} hoặc hotline ${HOTLINE}.` },
              { hinh: "xacnhan", tieuDe: "Xác nhận", moTa: "Chúng tôi xác nhận đã nhận trong [[2 ngày làm việc]]." },
              { hinh: "chat", tieuDe: "Trả lời", moTa: "Bạn nhận kết quả trong [[7 ngày làm việc]]." },
            ],
          },
          {
            kieu: "doan",
            chu: "Điều khoản này theo pháp luật Việt Nam. Nếu thương lượng không thành trong [[30 ngày]], tranh chấp được giải quyết tại [[toà án có thẩm quyền ở Hà Nội]].",
          },
        ],
      },
      {
        ten: "Khi điều khoản thay đổi",
        khoi: [
          {
            kieu: "doan",
            chu: "Chúng tôi đăng bản mới ở trang này và gửi email cho khách hàng đang dùng dịch vụ trước ít nhất [[15 ngày]].",
          },
        ],
      },
    ],
    baiLienQuan: ["5-cau-hoi-truoc-khi-dua-ai-vao-phan-mem", "phan-quyen-cho-tro-ly-ai", "rag-la-gi"],
  },
  {
    slug: "chinh-sach-bao-mat",
    ten: "Chính sách bảo mật thông tin",
    chuNoi: "bảo mật thông tin",
    moTa: "Website này thu thập gì của bạn, dùng vào việc gì, giữ bao lâu và ai được xem.",
    seo: {
      tieuDe: "Chính sách bảo mật thông tin khách hàng và người xem web",
      moTa: "Website Kiosk AI thu thập thông tin gì, dùng vào việc gì, giữ trong bao lâu, ai được xem và cách bạn yêu cầu xem, sửa hoặc xoá thông tin của mình.",
    },
    anh: "/images/demo/ky-su-phan-mem.webp",
    moTaAnh: "Hai bàn tay gõ mã nguồn trên máy tính xách tay",
    apDungTu: "[[01/01/2027]]",
    capNhat: "2026-12-17",
    yChinh: [
      { hinh: "but", tieuDe: "Bạn tự điền", moTa: "Chỉ nhận thông tin từ form, khung chat" },
      { hinh: "khien", tieuDe: "Không mua bán", moTa: "Thông tin của bạn không phải hàng hoá" },
      { hinh: "maychu", tieuDe: "Lưu tại Việt Nam", moTa: "Máy chủ và bản sao lưu ở trong nước" },
    ],
    muc: [
      {
        ten: "Thông tin chúng tôi nhận",
        khoi: [
          {
            kieu: "bang",
            cot: ["Nơi bạn điền", "Thông tin", "Dùng để", "Giữ trong"],
            hang: [
              [
                { hinh: "dienthoai", chu: "Liên hệ tư vấn" },
                "Họ tên, số điện thoại, công ty, nhu cầu, mô tả",
                "Gọi lại tư vấn, gửi báo giá",
                "[[24 tháng]] từ lần liên hệ cuối",
              ],
              [
                { hinh: "chat", chu: "Trợ lý trên website" },
                "Câu hỏi bạn gõ, họ tên và số điện thoại nếu bạn để lại",
                "Trả lời, chuyển cho chuyên viên gọi lại",
                "[[6 tháng]]",
              ],
              [{ hinh: "thu", chu: "Nhận bài viết mới" }, "Email", "Gửi bài viết", "Đến khi bạn huỷ nhận"],
              [
                { hinh: "canhan", chu: "Ứng tuyển" },
                "Họ tên, số điện thoại, email, CV, liên kết, lời giới thiệu",
                "Xét tuyển, hẹn phỏng vấn",
                "[[12 tháng]] từ ngày nộp",
              ],
              [
                { hinh: "khoa", chu: "Tài khoản khách hàng" },
                "Tên tài khoản, nhật ký đăng nhập",
                "Đăng nhập, bảo vệ tài khoản",
                "Đến khi hợp đồng kết thúc",
              ],
            ],
          },
          {
            kieu: "luu-y",
            chu: "Đừng gửi số CCCD, thông tin bệnh án hay mật khẩu qua form và khung chat trên website. Chúng tôi không cần những thông tin này để tư vấn.",
          },
        ],
      },
      {
        ten: "Cookie và dữ liệu kỹ thuật",
        khoi: [
          {
            kieu: "trang-thai",
            ds: [
              {
                hinh: "cookie",
                tieuDe: "Cookie quảng cáo",
                moTa: "Website không đặt cookie để quảng cáo.",
                nhan: { mau: "xanhla", chu: "Không dùng" },
              },
              {
                hinh: "an",
                tieuDe: "Công cụ theo dõi của bên thứ ba",
                moTa: "Nếu sau này dùng công cụ đo lường, chúng tôi hỏi ý bạn trước.",
                nhan: { mau: "xanhla", chu: "Không dùng" },
              },
              {
                hinh: "chat",
                tieuDe: "Cuộc trò chuyện với trợ lý trên máy bạn",
                moTa: "Chỉ nằm trong trang đang mở.",
                nhan: { mau: "xam", chu: "Mất khi đóng trang" },
              },
              {
                hinh: "maychu",
                tieuDe: "Nhật ký truy cập máy chủ",
                moTa: "Địa chỉ IP, loại trình duyệt, thời điểm, để chống tấn công và sửa lỗi.",
                nhan: { mau: "xam", chu: "Giữ [[90 ngày]]" },
              },
            ],
          },
        ],
      },
      {
        ten: "Ai được xem",
        khoi: [
          {
            kieu: "luoi-the",
            ds: [
              { hinh: "nguoi", tieuDe: "Nhân viên Kiosk AI", moTa: "Tư vấn, tuyển dụng, kỹ thuật. Mỗi người chỉ xem phần việc của mình." },
              { hinh: "maychu", tieuDe: "Đơn vị cho thuê máy chủ", moTa: "[[Tên nhà cung cấp]], theo hợp đồng có điều khoản bảo mật." },
              { hinh: "nganhang", tieuDe: "Cơ quan nhà nước", moTa: "Khi có yêu cầu đúng thẩm quyền và đúng quy định." },
            ],
          },
        ],
      },
      {
        ten: "Cách chúng tôi bảo vệ",
        khoi: [
          {
            kieu: "luoi-the",
            ds: [
              { hinh: "khoa", tieuDe: "Mã hoá", moTa: "Dữ liệu được mã hoá trên đường truyền." },
              { hinh: "canhan", tieuDe: "Phân quyền", moTa: "Theo vai trò, ghi lại ai đã xem và sửa." },
              { hinh: "vong", tieuDe: "Sao lưu", moTa: "[[Hằng ngày]], bản sao lưu đặt tại Việt Nam." },
            ],
          },
        ],
      },
      {
        ten: "Xem, sửa hoặc xoá thông tin của bạn",
        khoi: [
          {
            kieu: "doan",
            chu: "Bạn có thể yêu cầu xem, sửa, xoá hoặc ngừng dùng thông tin của mình. Cách gửi và thời hạn xử lý ở trang {bao-ve-du-lieu-ca-nhan|Bảo vệ dữ liệu cá nhân}.",
          },
        ],
      },
      {
        ten: "Khi chính sách thay đổi",
        khoi: [
          {
            kieu: "doan",
            chu: "Bản mới được đăng ở trang này, kèm ngày áp dụng. Nếu thay đổi mục đích dùng thông tin, chúng tôi hỏi lại ý bạn trước khi áp dụng.",
          },
        ],
      },
    ],
    baiLienQuan: ["du-lieu-dat-tai-viet-nam-khi-dung-ai", "phan-quyen-cho-tro-ly-ai", "rag-la-gi"],
  },
  {
    slug: "bao-ve-du-lieu-ca-nhan",
    ten: "Bảo vệ dữ liệu cá nhân",
    chuNoi: "dữ liệu cá nhân",
    moTa: "Quyền của bạn với dữ liệu cá nhân của mình và cách yêu cầu Kiosk AI thực hiện, theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15.",
    seo: {
      tieuDe: "Bảo vệ dữ liệu cá nhân: quyền của bạn và cách yêu cầu",
      moTa: "Quyền của bạn theo Luật Bảo vệ dữ liệu cá nhân, cách gửi yêu cầu xem, sửa, xoá dữ liệu, thời hạn xử lý và việc Kiosk AI làm khi có sự cố.",
    },
    anh: "/images/demo/dien-thoai.webp",
    moTaAnh: "Người cầm điện thoại bên máy tính xách tay",
    apDungTu: "[[01/01/2027]]",
    capNhat: "2026-12-17",
    yChinh: [
      { hinh: "chat", tieuDe: "2 ngày làm việc", moTa: "Để phản hồi yêu cầu của bạn" },
      { hinh: "dongho", tieuDe: "10 đến 20 ngày", moTa: "Để thực hiện, tuỳ loại yêu cầu" },
      { hinh: "dung", tieuDe: "Im lặng không phải đồng ý", moTa: "Bạn phải đồng ý rõ ràng" },
    ],
    muc: [
      {
        ten: "Quyền của bạn",
        khoi: [
          {
            kieu: "luoi-the",
            haiCot: true,
            ds: [
              { hinh: "mat", tieuDe: "Được biết", moTa: "Dữ liệu của mình đang được xử lý thế nào." },
              { hinh: "chon", tieuDe: "Đồng ý hoặc không", moTa: "Và rút lại sự đồng ý đã cho." },
              { hinh: "but", tieuDe: "Xem và chỉnh sửa", moTa: "Hoặc yêu cầu chúng tôi chỉnh sửa." },
              { hinh: "xoa", tieuDe: "Xoá, hạn chế, phản đối", moTa: "Hoặc yêu cầu cung cấp dữ liệu cho bạn." },
              { hinh: "can", tieuDe: "Khiếu nại, khởi kiện", moTa: "Tố cáo và yêu cầu bồi thường thiệt hại." },
              { hinh: "khien", tieuDe: "Yêu cầu bảo vệ", moTa: "Áp dụng biện pháp bảo vệ dữ liệu của mình." },
            ],
          },
        ],
      },
      {
        ten: "Cách gửi yêu cầu",
        khoi: [
          {
            kieu: "cac-buoc",
            ds: [
              {
                hinh: "gui",
                tieuDe: "Gửi yêu cầu",
                moTa: `Viết email tới ${EMAIL}, ghi họ tên, số điện thoại đã dùng và việc bạn muốn làm.`,
              },
              { hinh: "vantay", tieuDe: "Xác minh", moTa: "Chúng tôi phản hồi trong 2 ngày làm việc và xác minh đúng người yêu cầu." },
              { hinh: "thu", tieuDe: "Nhận kết quả", moTa: "Chúng tôi thực hiện và báo lại qua email, đúng thời hạn bên dưới." },
            ],
          },
        ],
      },
      {
        ten: "Thời hạn xử lý",
        khoi: [
          {
            kieu: "thoi-han",
            ds: [
              { viec: "Xem, chỉnh sửa, cung cấp dữ liệu", ngay: 10, giaHan: 10 },
              { viec: "Rút lại đồng ý, hạn chế, phản đối", ngay: 15, giaHan: 15 },
              { viec: "Áp dụng biện pháp bảo vệ", ngay: 15, giaHan: 15 },
              { viec: "Xoá dữ liệu", ngay: 20, giaHan: 20 },
            ],
          },
          {
            kieu: "doan",
            chu: "Thời hạn theo Điều 5 Nghị định 356/2025/NĐ-CP. Mỗi yêu cầu chỉ gia hạn một lần và chúng tôi báo rõ lý do. Việc rút lại đồng ý không ảnh hưởng tới phần đã xử lý trước đó.",
          },
        ],
      },
      {
        ten: "Khi Kiosk AI xử lý thay cho khách hàng",
        khoi: [
          {
            kieu: "doan",
            chu: "Khi bạn hỏi chatbot của một cửa hàng hay lấy số ở kiosk bệnh viện, đơn vị đó quyết định dùng dữ liệu vào việc gì. Kiosk AI chỉ xử lý theo hợp đồng với họ.",
          },
          {
            kieu: "bang",
            cot: ["Dịch vụ", "Dữ liệu có thể gặp", "Nơi nhận yêu cầu của bạn"],
            hang: [
              [{ hinh: "chat", chu: "Trợ lý, chatbot" }, "Nội dung chat, tên, số điện thoại", "Đơn vị sở hữu website, kênh chat"],
              [
                { hinh: "kiosk", chu: "Kiosk tự phục vụ" },
                "Giọng nói, thông tin trên CCCD, thẻ BHYT",
                "Bệnh viện, ngân hàng, cơ quan đặt kiosk",
              ],
              [
                { hinh: "chungtu", chu: "AI đọc chứng từ" },
                "Tên, mã số thuế, số tài khoản trên chứng từ",
                "Doanh nghiệp tải chứng từ lên",
              ],
            ],
          },
          { kieu: "doan", chu: "Nếu bạn gửi nhầm cho chúng tôi, chúng tôi chuyển yêu cầu tới đơn vị đó và báo bạn biết." },
        ],
      },
      {
        ten: "Dữ liệu và AI",
        khoi: [
          {
            kieu: "luoi-the",
            ds: [
              {
                hinh: "robot",
                tieuDe: "Biết mình nói với ai",
                moTa: "Trợ lý luôn cho biết bạn đang nói chuyện với AI, và có cách để gặp nhân viên.",
              },
              {
                hinh: "khoa",
                tieuDe: "Không dùng chung",
                moTa: "[[Không dùng dữ liệu của khách hàng này để huấn luyện AI cho khách hàng khác]].",
              },
              {
                hinh: "an",
                tieuDe: "Che trước khi xem lại",
                moTa: "Dữ liệu cá nhân được [[che hoặc lược bỏ]] trước khi dùng để đánh giá câu trả lời.",
              },
            ],
          },
        ],
      },
      {
        ten: "Nơi lưu trữ",
        khoi: [
          {
            kieu: "doan",
            chu: "Gói cloud đặt tại máy chủ trong nước. Gói Xây riêng nằm trên hạ tầng của khách hàng. Nếu phải chuyển dữ liệu cá nhân ra nước ngoài, chúng tôi lập hồ sơ đánh giá tác động theo luật và báo trước cho khách hàng.",
          },
        ],
      },
      {
        ten: "Khi có sự cố",
        khoi: [
          {
            kieu: "so-lon",
            so: "72 giờ",
            nhan: "chậm nhất, kể từ khi phát hiện",
            chu: "Nếu phát hiện vi phạm có thể xâm phạm tính mạng, sức khoẻ, danh dự, nhân phẩm hoặc tài sản của bạn, chúng tôi báo cơ quan chuyên trách bảo vệ dữ liệu cá nhân. Người bị ảnh hưởng được báo [[trong cùng thời hạn đó]], kèm việc nên làm để tự bảo vệ.",
          },
        ],
      },
      {
        ten: "Người phụ trách",
        khoi: [
          {
            kieu: "nguoi-phu-trach",
            ten: "[[Họ tên]]",
            chucDanh: "[[Chức danh]], phụ trách bảo vệ dữ liệu cá nhân",
            lienHe: [{ hinh: "thu", chu: `Email ${EMAIL}` }, { hinh: "ghim", chu: lienHe.diaChi }],
          },
        ],
      },
    ],
    baiLienQuan: ["du-lieu-dat-tai-viet-nam-khi-dung-ai", "phan-quyen-cho-tro-ly-ai", "doc-hoa-don-bang-ai-do-chinh-xac"],
  },
  {
    slug: "chinh-sach-thanh-toan",
    ten: "Chính sách thanh toán",
    chuNoi: "thanh toán",
    moTa: "Cách tính phí, các đợt thanh toán và hoá đơn cho từng gói.",
    seo: {
      tieuDe: "Chính sách thanh toán: cách tính phí, các đợt, hoá đơn",
      moTa: "Cách tính phí từng gói của Kiosk AI, các đợt thanh toán khi xây riêng, thông tin chuyển khoản, hoá đơn điện tử và cách xử lý khi thanh toán chậm.",
    },
    anh: "/images/demo/bieu-do-giay.webp",
    moTaAnh: "Điện thoại đặt cạnh các tờ giấy in biểu đồ",
    apDungTu: "[[01/01/2027]]",
    capNhat: "2026-12-17",
    yChinh: [
      { hinh: "qua", tieuDe: "Dùng thử miễn phí", moTa: "Chưa cần thanh toán gì" },
      { hinh: "nganhang", tieuDe: "Vào tài khoản công ty", moTa: "Không nhận qua tài khoản cá nhân" },
      { hinh: "hoadon", tieuDe: "Luôn có hoá đơn", moTa: "Hoá đơn điện tử gửi qua email" },
    ],
    muc: [
      {
        ten: "Phí theo từng gói",
        khoi: [
          {
            kieu: "bang",
            cot: ["Gói", "Cách tính", "Khi nào thanh toán"],
            hang: [
              [{ hinh: "qua", chu: "Dùng thử" }, "Miễn phí", "Không phải thanh toán"],
              [
                { hinh: "toanha", chu: "Doanh nghiệp" },
                "Theo số lượt hỏi, số kiosk",
                "[[Hằng tháng hoặc trả trước theo năm]], trong [[10 ngày]] từ khi nhận thông báo phí",
              ],
              [{ hinh: "lop", chu: "Xây riêng" }, "Theo quy mô và yêu cầu", "Chia [[3 đợt]] theo tiến độ dự án"],
            ],
          },
          { kieu: "doan", chu: "Giá trong báo giá [[chưa gồm thuế GTGT]] và có hiệu lực [[30 ngày]]." },
        ],
      },
      {
        ten: "Các đợt của gói Xây riêng",
        khoi: [
          {
            kieu: "dot-thanh-toan",
            ds: [
              { tyLe: "[[40%]]", tieuDe: "Ký hợp đồng", moTa: "Bắt đầu khảo sát, gom dữ liệu" },
              { tyLe: "[[40%]]", tieuDe: "Bàn giao bản chạy thử", moTa: "AI chạy với một nhóm người dùng nhỏ" },
              { tyLe: "[[20%]]", tieuDe: "Nghiệm thu", moTa: "Hai bên ký biên bản" },
            ],
          },
        ],
      },
      {
        ten: "Thông tin chuyển khoản",
        khoi: [
          {
            kieu: "tai-khoan",
            soTaiKhoan: "[[Điền sau]]",
            chuTaiKhoan: CONG_TY,
            nganHang: "[[Điền sau]]",
            noiDung: [{ ma: "KIOSKAI", nhan: "Tên dịch vụ" }, { ma: "HD0125", nhan: "Mã hợp đồng" }, { ma: "DOT1", nhan: "Đợt thanh toán" }],
            viDu: "Ví dụ cho hợp đồng HD0125, đợt 1.",
          },
          {
            kieu: "luu-y",
            chu: `Nếu nhận được tin báo đổi số tài khoản, bạn gọi hotline ${HOTLINE} để xác nhận trước khi chuyển. Kiosk AI không báo đổi tài khoản qua tin nhắn.`,
          },
        ],
      },
      {
        ten: "Hoá đơn",
        khoi: [
          {
            kieu: "doan",
            chu: "Hoá đơn điện tử gửi về email bạn đăng ký. Bạn cung cấp tên đơn vị, mã số thuế, địa chỉ và email nhận hoá đơn khi ký hợp đồng.",
          },
          { kieu: "doan", chu: "Thông tin trên hoá đơn bị sai thì báo lại sớm để chúng tôi điều chỉnh theo quy định." },
        ],
      },
      {
        ten: "Khi thanh toán chậm",
        khoi: [
          {
            kieu: "moc-thoi-gian",
            ds: [
              {
                mau: "vang",
                khi: "Quá hạn [[7 ngày]]",
                tieuDe: "Nhắc phí",
                moTa: "Chúng tôi gửi email và gọi nhắc, dịch vụ vẫn chạy bình thường.",
              },
              { mau: "cam", khi: "Quá hạn [[15 ngày]]", tieuDe: "Tạm ngưng", moTa: "Dịch vụ tạm ngưng, dữ liệu vẫn được giữ." },
              {
                mau: "do",
                khi: "Quá hạn [[45 ngày]]",
                tieuDe: "Có thể chấm dứt",
                moTa: "Dữ liệu xử lý theo {huy-dich-vu-hoan-tien|chính sách huỷ dịch vụ}.",
              },
            ],
          },
          { kieu: "doan", chu: "Nếu cần thêm thời gian, bạn báo trước hạn để hai bên thống nhất ngày mới." },
        ],
      },
      {
        ten: "Khi giá thay đổi",
        khoi: [{ kieu: "doan", chu: "Chúng tôi báo trước ít nhất [[30 ngày]]. Giá mới không áp dụng cho kỳ bạn đã trả." }],
      },
    ],
    baiLienQuan: ["goi-dung-thu-cho-doanh-nghiep-nho", "5-cau-hoi-truoc-khi-dua-ai-vao-phan-mem", "chatbot-hay-tro-ly-trong-phan-mem"],
  },
  {
    slug: "chinh-sach-dung-thu",
    ten: "Chính sách dùng thử",
    chuNoi: "dùng thử",
    moTa: "Gắn trợ lý vào một website hoặc phần mềm để thấy hiệu quả trước, chưa phải trả phí.",
    seo: {
      tieuDe: "Chính sách dùng thử trợ lý AI miễn phí cho doanh nghiệp",
      moTa: "Dùng thử trợ lý AI của Kiosk AI: ai được dùng, có gì trong gói, các bước đăng ký, giới hạn khi thử và dữ liệu của bạn ra sao khi hết thời gian.",
    },
    anh: "/images/demo/huan-luyen.webp",
    moTaAnh: "Hai bàn tay đang gõ trên máy tính xách tay",
    apDungTu: "[[01/01/2027]]",
    capNhat: "2026-12-17",
    yChinh: [
      { hinh: "lich", tieuDe: "[[14 ngày]] miễn phí", moTa: "Tính từ ngày trợ lý bắt đầu chạy" },
      { hinh: "vi", tieuDe: "[[Không tự tính phí]]", moTa: "Hết hạn thì dừng, không tự chuyển gói" },
      { hinh: "xoa", tieuDe: "Xoá sau [[30 ngày]]", moTa: "Nếu bạn không dùng tiếp" },
    ],
    muc: [
      {
        ten: "Ai được dùng thử",
        khoi: [
          {
            kieu: "doan",
            chu: "Doanh nghiệp, cơ quan, cửa hàng có website hoặc phần mềm đang chạy. Mỗi đơn vị được dùng thử [[1 lần]]. Nếu cần thử cho một phần mềm khác, bạn trao đổi với chuyên viên.",
          },
        ],
      },
      {
        ten: "Có gì trong gói",
        khoi: [
          {
            kieu: "so-sanh",
            ds: [
              {
                ten: "Gồm có",
                hinh: "xacnhan",
                mau: "xanhla",
                ds: ["1 trợ lý AI", "Nạp tài liệu hướng dẫn có sẵn", "Gắn vào website bằng một dòng mã", "Hỗ trợ qua Zalo, email"],
              },
              {
                ten: "Chưa gồm",
                hinh: "dung",
                mau: "khong",
                ds: [
                  "Kiosk và thiết bị phần cứng",
                  "Chatbot trên Zalo, Messenger",
                  "AI đọc chứng từ",
                  "Tích hợp ERP, CRM, cài trên máy chủ riêng",
                ],
              },
            ],
          },
        ],
      },
      {
        ten: "Các bước dùng thử",
        khoi: [
          {
            kieu: "cac-buoc",
            ds: [
              { hinh: "dienthoai", tieuDe: "Đăng ký", moTa: "Để lại số điện thoại, chuyên viên gọi lại trong ngày làm việc." },
              { hinh: "chungtu", tieuDe: "Gửi tài liệu", moTa: "File hướng dẫn Word, PDF hoặc video có sẵn." },
              { hinh: "ma", tieuDe: "Gắn và chạy", moTa: "Trợ lý chạy trên website của bạn sau vài ngày." },
              { hinh: "bieudo", tieuDe: "Xem kết quả", moTa: "Cùng xem câu đã trả lời và câu còn thiếu." },
            ],
          },
        ],
      },
      {
        ten: "Giới hạn khi dùng thử",
        khoi: [
          {
            kieu: "o-so",
            ds: [
              { hinh: "chat", nhan: "Lượt hỏi", giaTri: "Tối đa [[500 lượt]]", moTa: "Đủ để một nhóm nhỏ dùng hằng ngày." },
              { hinh: "chungtu", nhan: "Tài liệu nạp vào", giaTri: "Tối đa [[50 MB]]", moTa: "Word, PDF, video hướng dẫn." },
            ],
          },
          {
            kieu: "doan",
            chu: "Bản dùng thử không kèm cam kết thời gian hoạt động như gói trả phí. Bạn không nên đưa dữ liệu mật hoặc dữ liệu cá nhân nhạy cảm vào.",
          },
        ],
      },
      {
        ten: "Khi hết thời gian",
        khoi: [
          {
            kieu: "so-sanh",
            ds: [
              {
                ten: "Bạn dùng tiếp",
                hinh: "tenlua",
                mau: "xanh",
                ds: ["Chọn gói Doanh nghiệp hoặc Xây riêng", "Giữ nguyên trợ lý và tài liệu đã nạp", "Chỉ tính phí từ [[ngày ký hợp đồng]]"],
              },
              {
                ten: "Bạn dừng lại",
                hinh: "dung",
                mau: "xam",
                ds: ["Trợ lý tự tắt, không phát sinh phí", "Bạn gỡ dòng mã khỏi website", "Tài liệu, lịch sử chat xoá sau [[30 ngày]]"],
              },
            ],
          },
          { kieu: "doan", chu: "Muốn xoá sớm hơn, bạn chỉ cần báo chúng tôi." },
        ],
      },
    ],
    baiLienQuan: ["goi-dung-thu-cho-doanh-nghiep-nho", "dua-tro-ly-ai-vao-quay-ban-hang", "chatbot-hay-tro-ly-trong-phan-mem"],
  },
  {
    slug: "ho-tro-bao-hanh",
    ten: "Hỗ trợ và bảo hành",
    chuNoi: "bảo hành",
    moTa: "Liên hệ ở đâu khi cần, chúng tôi phản hồi trong bao lâu và phần nào được bảo hành.",
    seo: {
      tieuDe: "Hỗ trợ và bảo hành: kênh liên hệ, thời gian xử lý",
      moTa: "Kênh hỗ trợ của Kiosk AI, thời gian phản hồi theo mức độ, thời hạn bảo hành phần mềm và kiosk, cách báo lỗi và trường hợp không bảo hành.",
    },
    anh: "/images/demo/ho-tro.webp",
    moTaAnh: "Nhân viên hỗ trợ ngồi trước hai màn hình máy tính, cạnh điện thoại bàn",
    apDungTu: "[[01/01/2027]]",
    capNhat: "2026-12-17",
    yChinh: [
      { hinh: "dienthoai", tieuDe: "Gọi hotline khi khẩn cấp", moTa: "Phản hồi trong [[1 giờ]]" },
      { hinh: "kiosk", tieuDe: "Bảo hành tại chỗ", moTa: "Kỹ thuật đến nơi đặt kiosk" },
      { hinh: "sao", tieuDe: "Ưu tiên gói trả phí", moTa: "Gói Doanh nghiệp và Xây riêng" },
    ],
    muc: [
      {
        ten: "Kênh hỗ trợ",
        khoi: [
          {
            kieu: "kenh-ho-tro",
            ds: [
              { kenh: "hotline", giaTri: HOTLINE, moTa: "Hệ thống dừng, kiosk không hoạt động" },
              { kenh: "zalo", giaTri: ZALO, moTa: "Hỏi cách dùng, gửi ảnh chụp lỗi" },
              { kenh: "email", giaTri: EMAIL, moTa: "Yêu cầu cần lưu vết, gửi tài liệu" },
            ],
          },
          { kieu: "gio-lam-viec", ds: [...GIO_LAM_VIEC, { ngay: "Ngoài giờ", gio: "Để lại thông tin, chúng tôi gọi lại sớm nhất" }] },
        ],
      },
      {
        ten: "Thời gian phản hồi",
        khoi: [
          {
            kieu: "bang",
            cot: ["Mức độ", "Ví dụ", "Phản hồi trong", "Khắc phục trong"],
            hang: [
              [{ mucDo: "khan-cap", chu: "Khẩn cấp" }, "Trợ lý hoặc kiosk dừng hoàn toàn", "[[1 giờ]]", "[[4 giờ]]"],
              [{ mucDo: "cao", chu: "Cao" }, "Một chức năng chính bị lỗi, vẫn có cách làm tạm", "[[4 giờ]]", "[[1 ngày làm việc]]"],
              [
                { mucDo: "thuong", chu: "Thường" },
                "Câu trả lời chưa đúng, cần chỉnh giao diện",
                "[[1 ngày làm việc]]",
                "[[3 ngày làm việc]]",
              ],
            ],
          },
          { kieu: "doan", chu: "Thời gian tính trong giờ làm việc. Hợp đồng có mức cam kết riêng thì theo hợp đồng." },
        ],
      },
      {
        ten: "Thời hạn bảo hành",
        khoi: [
          {
            kieu: "o-so",
            ds: [
              { hinh: "maydam", nhan: "Phần mềm trên cloud", giaTri: "Suốt thời gian thuê", moTa: "Sửa lỗi, cập nhật bản mới." },
              {
                hinh: "ma",
                nhan: "Phần mềm xây riêng",
                giaTri: "[[12 tháng]]",
                moTa: "Từ ngày nghiệm thu. Sửa lỗi so với yêu cầu đã ký.",
              },
              { hinh: "kiosk", nhan: "Kiosk", giaTri: "[[24 tháng]]", moTa: "Từ ngày bàn giao. Sửa hoặc thay linh kiện tại chỗ." },
              { hinh: "hoadon", nhan: "Giấy in, phụ kiện hao mòn", giaTri: "Không bảo hành", moTa: "Mua thêm theo báo giá." },
            ],
          },
        ],
      },
      {
        ten: "Cách yêu cầu bảo hành",
        khoi: [
          {
            kieu: "cac-buoc",
            ds: [
              { hinh: "may", tieuDe: "Báo lỗi", moTa: "Gửi ảnh hoặc video lỗi, mã hợp đồng hoặc số máy của kiosk." },
              { hinh: "tainghe", tieuDe: "Kiểm tra từ xa", moTa: "Kỹ thuật xem nhật ký, hướng dẫn xử lý nếu làm được ngay." },
              { hinh: "ghim", tieuDe: "Đến tận nơi", moTa: "Cần sửa phần cứng thì kỹ thuật đến trong [[2 ngày làm việc]]." },
            ],
          },
          { kieu: "doan", chu: "Nếu phải mang kiosk về sửa quá [[3 ngày làm việc]], chúng tôi [[cho mượn máy thay thế]]." },
        ],
      },
      {
        ten: "Trường hợp không bảo hành",
        khoi: [
          {
            kieu: "khong-duoc",
            ds: [
              "Hỏng do va đập, nước, cháy nổ, nguồn điện không ổn định hoặc thiên tai.",
              "Tự ý tháo máy, thay linh kiện hoặc sửa mã nguồn.",
              "Lỗi từ phần mềm, mạng hoặc thiết bị của bên khác.",
              "AI trả lời sai vì tài liệu đưa vào đã cũ hoặc thiếu.",
            ],
          },
          { kieu: "doan", chu: "Với các trường hợp này, chúng tôi vẫn hỗ trợ và báo chi phí trước khi làm." },
        ],
      },
    ],
    baiLienQuan: ["tuan-dau-chay-kiosk-tai-sanh", "ra-mat-tro-ly-chi-duong-trong-phan-mem", "dua-tro-ly-ai-vao-quay-ban-hang"],
  },
  {
    slug: "huy-dich-vu-hoan-tien",
    ten: "Huỷ dịch vụ và hoàn tiền",
    chuNoi: "hoàn tiền",
    moTa: "Huỷ thế nào, được hoàn bao nhiêu và khi nào nhận lại tiền.",
    seo: {
      tieuDe: "Huỷ dịch vụ và hoàn tiền: cách huỷ, mức hoàn, thời hạn",
      moTa: "Cách huỷ dịch vụ Kiosk AI, mức hoàn tiền theo từng gói, khi nào nhận được tiền, trường hợp không hoàn và dữ liệu của bạn được xử lý thế nào sau khi huỷ.",
    },
    anh: "/images/demo/gap-mat.webp",
    moTaAnh: "Hai người trao đổi bên bàn gỗ, có sổ tay và điện thoại",
    apDungTu: "[[01/01/2027]]",
    capNhat: "2026-12-17",
    yChinh: [
      { hinh: "lich", tieuDe: "Báo trước [[30 ngày]]", moTa: "Huỷ được bất cứ lúc nào" },
      { hinh: "tienve", tieuDe: "[[10 ngày làm việc]]", moTa: "Để tiền hoàn về tài khoản của bạn" },
      { hinh: "tai", tieuDe: "[[30 ngày]] tải dữ liệu", moTa: "Trước khi chúng tôi xoá" },
    ],
    muc: [
      {
        ten: "Cách huỷ",
        khoi: [
          {
            kieu: "cac-buoc",
            ds: [
              { hinh: "gui", tieuDe: "Gửi yêu cầu", moTa: `Người đại diện hoặc quản trị tài khoản gửi email tới ${EMAIL}.` },
              { hinh: "xacnhan", tieuDe: "Xác nhận", moTa: "Trong [[2 ngày làm việc]], chúng tôi báo ngày dừng và số tiền hoàn." },
              { hinh: "tai", tieuDe: "Nhận lại dữ liệu", moTa: "Tải tài liệu, lịch sử chat và báo cáo về." },
              { hinh: "tienve", tieuDe: "Hoàn tất", moTa: "Dịch vụ dừng, tiền hoàn về tài khoản của bạn." },
            ],
          },
        ],
      },
      {
        ten: "Mức hoàn tiền",
        khoi: [
          {
            kieu: "bang",
            cot: ["Trường hợp", "Mức hoàn", "Cách tính"],
            hang: [
              ["Dùng thử", { nhan: { mau: "xam", chu: "Không phát sinh phí" } }, "Dừng bất cứ lúc nào"],
              [
                "Doanh nghiệp, trả theo tháng",
                { nhan: { mau: "xam", chu: "[[Không hoàn]]" } },
                "[[Dịch vụ chạy đến hết tháng đang dùng]]",
              ],
              ["Doanh nghiệp, trả trước theo năm", { nhan: { mau: "xanh", chu: "[[Hoàn một phần]]" } }, "[[Phí của các tháng chưa dùng]]"],
              ["Xây riêng", { nhan: { mau: "xanh", chu: "[[Hoàn một phần]]" } }, "[[Số đã trả, trừ khối lượng đã làm theo biên bản]]"],
              [
                "Kiosk lỗi do nhà sản xuất",
                { nhan: { mau: "xanhla", chu: "[[Đổi máy hoặc hoàn đủ]]" } },
                "[[Báo trong 7 ngày từ khi bàn giao]]",
              ],
              [
                "Kiosk AI không khắc phục được lỗi",
                { nhan: { mau: "xanhla", chu: "[[Hoàn từ ngày lỗi]]" } },
                "[[Toàn bộ phí tính từ ngày xảy ra lỗi]]",
              ],
            ],
          },
        ],
      },
      {
        ten: "Khi nào nhận được tiền",
        khoi: [
          {
            kieu: "doan",
            chu: "Trong [[10 ngày làm việc]] từ ngày hai bên xác nhận số tiền. Chúng tôi chuyển về đúng tài khoản bạn đã dùng để thanh toán. Muốn nhận ở tài khoản khác, bạn gửi văn bản có chữ ký của người đại diện.",
          },
        ],
      },
      {
        ten: "Trường hợp không hoàn tiền",
        khoi: [
          {
            kieu: "khong-duoc",
            ds: [
              "Dịch vụ bị dừng do vi phạm mục Những việc không được làm trong {dieu-khoan-dich-vu|Điều khoản dịch vụ}.",
              "Chi phí đã trả cho bên thứ ba theo yêu cầu của bạn, ví dụ phí tin nhắn Zalo.",
              "Kiosk đặt làm riêng đã bàn giao và không có lỗi.",
            ],
          },
        ],
      },
      {
        ten: "Dữ liệu sau khi huỷ",
        khoi: [
          {
            kieu: "moc-thoi-gian",
            ds: [
              { mau: "den", khi: "Ngày dừng", tieuDe: "Dịch vụ tắt", moTa: "Trợ lý và kiosk ngừng trả lời." },
              { mau: "xanh", khi: "[[30 ngày]] tiếp theo", tieuDe: "Tải dữ liệu về", moTa: "Bạn vẫn đăng nhập và tải được dữ liệu." },
              { mau: "xam", khi: "Sau đó", tieuDe: "Xoá và xác nhận", moTa: "Xoá khỏi hệ thống và bản sao lưu, rồi gửi email xác nhận." },
            ],
          },
          { kieu: "doan", chu: "Chứng từ kế toán được giữ theo thời hạn luật định." },
        ],
      },
      {
        ten: "Nếu chưa đồng ý với kết quả",
        khoi: [
          {
            kieu: "doan",
            chu: `Bạn gửi khiếu nại kèm mã hợp đồng tới email ${EMAIL}. Người xem lại là [[quản lý không trực tiếp xử lý yêu cầu ban đầu]], trả lời trong [[7 ngày làm việc]].`,
          },
        ],
      },
    ],
    baiLienQuan: ["goi-dung-thu-cho-doanh-nghiep-nho", "du-lieu-dat-tai-viet-nam-khi-dung-ai", "5-cau-hoi-truoc-khi-dua-ai-vao-phan-mem"],
  },
];
