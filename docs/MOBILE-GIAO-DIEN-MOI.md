# Giao diện mobile mới: gom khối dài thành slide

Chốt ngày 15/12/2026. Bản xem trước: https://claude.ai/artifact/UTFgwWWQuWusQa7JJcwtvB (bản lưu: `Documents\Kiosk\kiosk-ai-preview\mobile-toan-web.html`).

Trạng thái: **đã code 15/12/2026**, chờ chỉnh thêm theo góp ý. Áp cho giao diện mobile, tức **dưới 640px** (web chỉ có 2 màn: dưới 640px là mobile, từ 640px là desktop, xem `MOBILE.md`); giao diện desktop giữ nguyên.

## Vì sao đổi

Trang chủ mobile hiện dài 12.842px, khoảng 15 màn hình điện thoại. Lý do chính: các khối nhiều thẻ (tính năng, giải pháp, bảng giá, 3 bước) đang xếp dọc từng thẻ. Bản mới gom các khối này thành slide vuốt ngang, trang chủ còn khoảng 5.700px (gần 7 màn).

## Luật chung cho slide mobile

Áp cho các khối Tính năng, Xem AI làm việc, Bảng giá. Khối 3 bước KHÔNG theo luật này, xem mục "Khối 3 bước: ghim khi cuộn dọc".

1. **Tự chuyển sau 5 giây.** Mỗi slide đứng 5 giây rồi tự sang slide kế. Tới slide cuối thì quay lại slide đầu.
2. **Người dùng chạm là dừng.** Vuốt, chạm vào slide, bấm tab hoặc chấm trang thì dừng tự chuyển. Sau 5 giây không chạm nữa thì tự chuyển chạy lại, đếm từ slide đang xem.
3. **Chỉ chạy khi đang nhìn thấy.** Khối nằm ngoài màn hình (đo bằng `IntersectionObserver`) hoặc tab trình duyệt bị ẩn (`document.hidden`) thì không chuyển.
4. **Tắt khi người dùng giảm chuyển động.** Máy bật `prefers-reduced-motion: reduce` thì không tự chuyển, chỉ vuốt tay.
5. **Tab và chấm đi theo slide.** Slide đổi (do vuốt hay tự chuyển) thì tab đang chọn và chấm trang đổi theo. Bấm tab hoặc chấm thì cuộn tới slide đó.
6. **Thẻ vừa khung.** Khối chỉ xem từng thẻ một thì thẻ rộng bằng khung trừ lề 1rem mỗi bên. Khối tính năng thì thẻ rộng khoảng 80% để lộ mép thẻ kế, báo hiệu vuốt được.
7. **Không chặn cuộn dọc.** Dải slide chỉ bắt vuốt ngang, vuốt dọc vẫn cuộn trang bình thường.

8. **Chuyển động cho mềm** (16/12/2026): chấm trang đang xem có vạch tiến độ chạy đúng 5 giây, người xem biết slide sắp tự chuyển; nền xanh của tab trượt sang tab mới; thẻ hé bên cạnh lùi nhẹ và mờ, vuốt thì tiến lên (`.dai-truot`, scroll-driven animation, trình duyệt chưa hỗ trợ thì đứng yên). Hàng tab vừa một dòng (`tabGiua`) là thanh chọn bo tròn, hàng tab dài là dải chip vuốt sát mép.

Đã làm: hook `hooks/useTuChuyenSlide.ts` và thẻ `components/slider/DaiSlide.tsx` (mobile là slide, web là lưới, cùng một HTML). Gợi ý ban đầu: gắn hook vào nhánh mobile của `components/slider/Slider.tsx`. Nhánh mobile vẫn là `.dai-vuot` (flex + scroll-snap), hook chỉ gọi `scrollTo` lên slide kế. Không tải Swiper ở mobile.

## Từng khối trang chủ

| Khối | Hiện tại | Mobile mới | Tự chuyển 5s |
|---|---|---|---|
| Hero | 3 dòng cam kết xếp dọc, khung demo cao | Cam kết gộp thành 2 dòng chữ nhỏ; dải ngành vuốt ngang; khung demo thấp lại, chỉ còn một cảnh hỏi đáp | Không |
| Tính năng (6 thẻ) | 6 thẻ cao xếp dọc | 1 dải slide, thẻ thấp, chấm trang ở dưới | Có |
| Xem AI làm việc (3 giải pháp) | 3 thẻ dài, mỗi thẻ một demo | Tab chọn giải pháp ở trên và slide bên dưới, mỗi lần một giải pháp; bỏ dòng chữ nhỏ "Hoạt cảnh minh hoạ, dữ liệu mẫu." | Có |
| Bắt đầu trong 3 bước | 3 thẻ dọc nối đường thẳng | **Ghim khi cuộn** (xem mục riêng bên dưới): thanh mũi tên 3 bước, vạch tiến độ, một thẻ bước | Không, đi theo cuộn dọc |
| Bảng giá (3 gói) | 3 gói xếp dọc | Tab Dùng thử, Doanh nghiệp, Xây riêng và slide; mở sẵn gói Doanh nghiệp | Có, bắt đầu từ gói Doanh nghiệp |
| Ước tính giờ tiết kiệm (chuyển sang trang Giới thiệu, 15/12/2026) | Thẻ thanh kéo và thẻ kết quả tách rời | Gộp một thẻ: thanh kéo ở trên, dải kết quả màu đậm ở đáy, kéo là số đổi ngay | Không |
| Câu hỏi thường gặp | Đoạn dẫn dài và danh sách xổ | Bỏ đoạn dẫn, giữ danh sách xổ, câu đầu mở sẵn | Không |
| Liên hệ | Danh sách hotline, email, địa chỉ | 3 nút Gọi hotline, Gửi email, Chỉ đường; số điện thoại và công ty chung một hàng; "Bạn quan tâm" xếp 2 dòng kín bề ngang, chữ cả form nhỏ hơn 20% (chốt 17/12/2026, áp dụng cả hộp bật lên) | Không |
| Chân trang | Liệt kê hết liên kết | Giữ khối kêu gọi tư vấn; nhóm Kiosk AI và Chính sách và điều khoản đứng cạnh nhau, Thông tin liên hệ ở dưới; mọi mục hiện sẵn, không gập (chốt 17/12/2026) | Không |

## Khối 3 bước: ghim khi cuộn dọc

Chốt ngày 15/12/2026. Khối này KHÔNG vuốt ngang và KHÔNG tự chuyển 5 giây; bước đổi theo thanh cuộn dọc của trang.

1. Cuộn tới khối thì khối **ghim lại** ngay dưới đầu trang (`position: sticky`, `top` bằng chiều cao đầu trang).
2. Người dùng cuộn tiếp xuống thì nội dung trang không trôi mà khối đổi lần lượt **bước 1, bước 2, bước 3**. Mỗi bước ứng với khoảng 360px cuộn (khối bọc ngoài cao bằng chiều cao phần ghim cộng 2 lần khoảng đó).
3. Thanh mũi tên trên cùng (Khảo sát, Huấn luyện, Vận hành) tô xanh bước đang xem, bước đã qua tô nhạt; bước đang xem có vệt sáng chạy qua. Dưới thanh là **vạch tiến độ** chạy liên tục theo cuộn.
4. Thẻ bước bên dưới trượt ngang sang thẻ của bước mới (khoảng 0,45 giây).
5. Qua bước 3 thì khối **nhả ra**, trang cuộn tiếp bình thường. Cuộn ngược lên thì đi lùi bước 3, 2, 1.
6. Bấm một mũi tên thì trang cuộn tới đúng đoạn của bước đó.
7. Dưới thẻ có dòng gợi ý "Cuộn xuống để sang bước tiếp".
   Phần ghim phủ kín màn: ảnh của bước chiếm hết phần còn trống, không để hở nền bên dưới (đổi 15/12/2026).
8. Máy bật giảm chuyển động: vẫn ghim và đổi bước theo cuộn, chỉ bỏ hiệu ứng trượt và vệt sáng.

Đã làm bằng CSS sticky và tính tiến độ lúc cuộn (`KhoiCacBuoc.tsx`, `CacBuocGhim.tsx`). Bản web giữ `TienTrinhBuoc.tsx` như hiện tại.

## Cảm giác chung trên mobile (16/12/2026)

- **Nút nổi** (trợ lý, liên hệ, lên đầu trang): mobile cỡ 2,75rem; cuộn xuống đọc thì cả cụm trượt ra mép phải cùng lúc header ẩn, cuộn lên thì về (`lui-khi-cuon` trong `globals.css`). Đang mở khung chat hoặc danh sách kênh thì đứng yên.
- **Hiện khi cuộn tới** (`data-aos`): mobile trồi lên 1,75rem, phóng từ 97%, 0,8 giây, lắng dần. Web giữ quãng 6,25rem như cũ.
- **Thẻ trắng** trên nền xám có bóng nhẹ (`bong-the`, chỉ mobile); web giữ thẻ phẳng, đổ bóng khi rê chuột.
- **Chạm**: nút, tab, chấm, thẻ bấm được lún nhẹ khi chạm (`active:scale`); đã tắt ô xám nháy mặc định của trình duyệt.
- **Khối 3 bước**: đổi bước như lật chồng thẻ (thẻ cũ lùi nhỏ và mờ, ảnh thẻ mới phóng nhẹ về cỡ thật).

## Các trang khác

- **Menu:** nằm sau nút ba gạch, bấm mới đổ ra, không dùng hàng menu vuốt ngang dưới header (chốt 17/12/2026). Mở toàn màn dưới đầu trang; liên kết lớn dễ bấm; nút "Nhận tư vấn miễn phí" và hai nút Gọi, Email đặt ở đáy cho gần ngón cái.
  Mục có trang con (Giải pháp dịch vụ, Tin tức, Tuyển dụng, Chính sách): bấm chữ thì vào trang, bấm mũi tên thì đổ danh sách ngay dưới, mỗi lần mở một mục. Trên web thì rê chuột vào là đổ bảng xuống.
- **Tìm kiếm** (`/tim-kiem`): kết quả chia tab kèm số lượng; hàng tab lướt ngang, vuốt ngang trên phần kết quả cũng đổi tab (web: giữ chuột kéo).
- **Giải pháp dịch vụ:** mỗi giải pháp một dòng gọn (biểu tượng, tên, mô tả 2 dòng, mũi tên) thay cho thẻ cao.
- **Tin tức:** mỗi bài một dòng, ảnh nhỏ bên trái, ngày đăng, tiêu đề, tóm tắt 2 dòng.
- **Tuyển dụng:** (đổi 17/12/2026) banner thấp, cao bằng trang Tin tức để thấy danh sách sớm; hàng ô lọc theo tên, ngành nghề, kinh nghiệm, mức lương nằm dưới banner, ngay trên danh sách; mỗi vị trí một thẻ trắng: nhãn Đang tuyển, tên, địa điểm, mức lương, kinh nghiệm, "Xem chi tiết". Bấm thẻ sang trang chi tiết riêng, nút Ứng tuyển nằm ở đó.
- **Mọi trang con** (15/12/2026): nền trang xám nhạt, thẻ trắng; khối nhiều thẻ (`LuoiThe`) và khối các bước (`DaiBuoc`) là dải slide tự chuyển như trang chủ.
- **Giải pháp, Tin tức, Tuyển dụng:** đầu trang là banner ảnh (`NoiDungBanner`). Danh sách giải pháp nằm ngay trên banner. Ô lọc của Tin tức và Tuyển dụng (`ThanhTim`) KHÔNG đặt trên banner mà đặt ngay trên danh sách.
- **Giới thiệu, khối Câu chuyện:** vuốt ngang trên thẻ hoặc ảnh để đổi chặng, không chỉ bấm tab; web giữ chuột kéo (17/12/2026, `hooks/useVuotNgang.ts`).
- **Chính sách** (17/12/2026): bảng, các bước, lưới thẻ là dải vuốt có chấm, KHÔNG tự chuyển vì khách cần đọc kỹ. "Tóm tắt nội dung" là thanh dính dưới header, bấm thì đổ danh sách mục.

## Còn mở

- Khối "Xem AI làm việc" trên mobile: đang dùng hình SVG nhẹ như bản xem trước (`hoat-canh/HinhGon.tsx`), chưa chốt hẳn.
- Ảnh bài viết tin tức: chờ ảnh thật (`.webp`, xem `SEO.md`).
