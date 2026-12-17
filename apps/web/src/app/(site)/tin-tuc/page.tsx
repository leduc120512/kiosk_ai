import Link from "next/link";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { FormNhanTin } from "@/features/tin-tuc/FormNhanTin";
import { TimBai } from "@/features/tin-tuc/TimBai";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/** ISR 10 phút (LAM_MOI.TIN_TUC): bài mới lên trang mà không phải build lại. */
export const revalidate = 600;

export const metadata = taoMetadata({
  tieuDe: "Tin tức và góc kiến thức AI cho doanh nghiệp",
  moTa: "Tin từ Kiosk AI, kinh nghiệm đưa AI vào phần mềm và ghi chép từ các dự án triển khai: trợ lý AI, kiosk tự phục vụ, AI đọc chứng từ.",
  duongDan: "/tin-tuc",
});

export default async function DanhSachTinTuc() {
  const ds = await duLieu.layDanhSachBaiViet();
  return (
    <>
      <section className={`${LOP_BANNER} min-h-72 sm:min-h-128`}>
        <NoiDungBanner
          anh="/images/banner-tin-tuc.webp"
          moTaAnh="Bàn làm việc có máy tính xách tay, giấy ghi chú và tài liệu"
          lopAnh="object-[70%_50%] sm:object-[50%_60%]"
          duongDan={[{ nhan: "Tin tức", duongDan: "/tin-tuc" }]}
          tieuDe={
            <>
              Tin tức và <span className="whitespace-nowrap text-brand-vien">góc kiến thức</span>
            </>
          }
          lopTieuDe="text-[2rem] sm:text-5xl"
          moTa="Tin từ Kiosk AI, kinh nghiệm đưa AI vào phần mềm và ghi chép từ các dự án triển khai thật."
        />
      </section>
      {/* Bỏ nội dung bài trước khi gửi xuống client: thẻ chỉ cần phần tóm tắt. */}
      <TimBai ds={ds.map(({ noiDung: _noiDung, ...b }) => b)} />
      <Khoi className="pt-0">
        <KhoiKeuGoi
          anh="/images/demo/ghi-tai-lieu.webp"
          tieuDe="Nhận bài viết mới"
          moTa="Mỗi tháng một email tổng hợp, không quảng cáo. Huỷ đăng ký bất cứ lúc nào."
        >
          <FormNhanTin />
        </KhoiKeuGoi>
        <p className="mt-5 text-center text-sm text-mute">
          Muốn viết bài cùng chúng tôi hoặc cần thông tin báo chí?{" "}
          <Link href="/#lien-he" prefetch={false} className="font-medium whitespace-nowrap text-brand hover:underline">
            Liên hệ với chúng tôi
          </Link>
        </p>
      </Khoi>
    </>
  );
}
