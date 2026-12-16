import { Khoi } from "@/components/ui/Khoi";
import { Nhan } from "@/components/ui/Nhan";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { CHANG_CAU_CHUYEN, CHU_CAU_CHUYEN } from "./cau-chuyen";
import { TabCauChuyen } from "./TabCauChuyen";

/** Khối "Câu chuyện": tiêu đề giữa, dưới là thẻ tab ba chặng (TabCauChuyen) và ảnh đổi theo tab. */
export function KhoiCauChuyen() {
  return (
    <Khoi>
      <div className="grid justify-items-center" data-aos="fade-up">
        <Nhan className="mb-3 justify-self-center">{CHU_CAU_CHUYEN.nhanKhoi}</Nhan>
      </div>
      <TieuDeKhoi
        tieuDe={
          <>
            {CHU_CAU_CHUYEN.tieuDeTruoc} <span className="text-brand">{CHU_CAU_CHUYEN.tieuDeNhan}</span>
          </>
        }
        moTa={CHU_CAU_CHUYEN.moTa}
      />
      <TabCauChuyen ds={CHANG_CAU_CHUYEN} />
    </Khoi>
  );
}
