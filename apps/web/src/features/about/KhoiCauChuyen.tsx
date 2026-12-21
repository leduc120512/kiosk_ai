import { Khoi } from "@/components/ui/Khoi";
import { Nhan } from "@/components/ui/Nhan";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { chuNoi } from "@/lib/chu";
import { layChangCauChuyen, layChuCauChuyen } from "./cau-chuyen";
import { TabCauChuyen } from "./TabCauChuyen";

/** Khối "Câu chuyện": tiêu đề giữa, dưới là thẻ tab ba chặng (TabCauChuyen) và ảnh đổi theo tab. */
export function KhoiCauChuyen() {
  const CHU_CAU_CHUYEN = layChuCauChuyen();
  return (
    <Khoi>
      <div className="grid justify-items-center" data-aos="fade-up">
        <Nhan className="mb-3 justify-self-center">{CHU_CAU_CHUYEN.nhanKhoi}</Nhan>
      </div>
      <TieuDeKhoi
        tieuDe={chuNoi("Bắt đầu từ một câu hỏi **rất quen**")}
        moTa={CHU_CAU_CHUYEN.moTa}
      />
      <TabCauChuyen ds={layChangCauChuyen()} />
    </Khoi>
  );
}
