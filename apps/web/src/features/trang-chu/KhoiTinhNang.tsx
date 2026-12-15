import type { TinhNang } from "@kiosk-web/shared/types";
import { TheNghieng } from "@/components/motion/TheNghieng";
import { BieuTuong } from "@/components/ui/BieuTuong";
import { Khoi } from "@/components/ui/Khoi";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";

/** Lưới thẻ tính năng: mobile 1 cột, xsm 2 cột, lg 3 cột. Di chuột vào thẻ thì nghiêng 3D (TheNghieng). */
export function KhoiTinhNang({ ds }: { ds: TinhNang[] }) {
  return (
    <Khoi id="tinh-nang">
      <TieuDeKhoi
        tieuDe={<>Chúng tôi làm AI cho <span className="text-brand">công việc thật</span> của doanh nghiệp</>}
        moTa="Từ trợ lý trả lời người dùng đến AI đọc chứng từ, tự động hoá quy trình. Làm theo đúng hệ thống bạn đang có."
      />
      <div className="grid gap-4 xsm:grid-cols-2 lg:grid-cols-3">
        {ds.map((t, i) => (
          <article key={t.id} data-aos="fade-up" data-aos-delay={(i % 3) * 80}>
            <TheNghieng goc={6} className="grid content-start gap-3 rounded-2xl border border-line bg-white p-7">
              <div className="noi-3d-cao">
                <BieuTuong khoa={t.bieuTuong} />
              </div>
              <h3 className="noi-3d mt-1.5 text-lg">{t.tieuDe}</h3>
              <p className="relative text-[0.9375rem] text-txt">{t.moTa}</p>
            </TheNghieng>
          </article>
        ))}
      </div>
    </Khoi>
  );
}
