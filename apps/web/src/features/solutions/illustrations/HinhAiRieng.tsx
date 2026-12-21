"use client";

import { useState } from "react";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { HuongDan, type BuocHuongDan } from "./HuongDan";
import { NutGoiY } from "./KhungHinh";

type NoiChay = "cloud" | "may-chu";

/** Chữ trong hình, gọi lúc dựng (chu() cần bảng chữ đã nạp). Bốn tệp hiện ra cộng 1.236 tệp khác là 1.240, khớp số "đã học". */
const layChu = () => ({
  taiLieu: chu("Tài liệu nội bộ"),
  tep: [
    chu("Quy trình nhập kho 2026.pdf"),
    chu("Bảng giá đại lý T12.xlsx"),
    chu("Mẫu hợp đồng dịch vụ.docx"),
    chu("Sổ tay nhân viên.pdf"),
    chu("và 1.236 tệp khác"),
  ],
  moHinh: chu("Mô hình AI riêng"),
  daHoc: chu("Đã học 1.240 tài liệu, tự cập nhật lúc 2 giờ sáng"),
  phanQuyen: chu("Phân quyền: Kế toán, Kho, Kinh doanh, Nhân sự"),
  hoiThu: chu("Hỏi thử: Hạn mức tạm ứng công tác phí?"),
  traLoi: chu("Tối đa 10 triệu đồng mỗi chuyến, cần trưởng phòng duyệt."),
  nguon: chu("Nguồn: Quy chế chi tiêu nội bộ 2026, mục 4.2"),
  noiChay: chu("Nơi chạy"),
  luaChon: { cloud: chu("Cloud tại Việt Nam"), "may-chu": chu("Máy chủ riêng") } satisfies Record<NoiChay, string>,
  moTaNoiChay: {
    cloud: chu("Đặt ở trung tâm dữ liệu tại Việt Nam, không cần mua máy chủ."),
    "may-chu": chu("Chạy trong mạng nội bộ, dữ liệu không rời khỏi đơn vị."),
  } satisfies Record<NoiChay, string>,
  huongDan: [chu("AI học từ tài liệu nội bộ"), chu("Hỏi thử, AI trả lời kèm nguồn"), chu("Chọn nơi chạy: cloud hoặc máy chủ riêng")],
});
const DS_NOI_CHAY: NoiChay[] = ["cloud", "may-chu"];

const LOP_O = "grid gap-2.5 rounded-2xl border px-4 py-3.5";

const Noi = () => <i className="ml-8 h-6.5 w-0.5 bg-[repeating-linear-gradient(var(--color-cham)_0_0.25rem,transparent_0.25rem_0.5rem)]" />;

/**
 * Tài liệu nội bộ đi vào mô hình riêng, phân quyền theo phòng ban, chạy trên máy chủ riêng.
 * Khách bấm "Hỏi thử" để xem AI trả lời kèm nguồn, hoặc đổi nơi chạy giữa cloud Việt Nam và máy chủ riêng.
 */
export function HinhAiRieng() {
  const CHU = layChu();
  const [daHoi, setDaHoi] = useState(false);
  const [noiChay, setNoiChay] = useState<NoiChay>("may-chu");

  const buocHuongDan: BuocHuongDan[] = [
    { chu: CHU.huongDan[0] ?? "", dich: "tai-lieu", bam: false, dung: 1600 },
    { chu: CHU.huongDan[1] ?? "", dich: "hoi-thu", lam: () => setDaHoi(true), dung: 2400 },
    { chu: CHU.huongDan[2] ?? "", dich: "noi-cloud", lam: () => setNoiChay("cloud"), dung: 2400 },
  ];

  return (
    <HuongDan
      buoc={buocHuongDan}
      datLai={() => {
        setDaHoi(false);
        setNoiChay("may-chu");
      }}
      className="max-w-120"
    >
      <div className="grid w-full max-w-120">
        <div className={`${LOP_O} border-line bg-white`}>
          <small className="text-xs font-medium text-mute">{CHU.taiLieu}</small>
          <div data-hd="tai-lieu" className="flex flex-wrap gap-1.5 text-[0.8125rem]">
            {CHU.tep.map((t) => (
              <span key={t} className="rounded-lg border border-line bg-soft px-2.25 py-1">
                {t}
              </span>
            ))}
          </div>
        </div>
        <Noi />
        <div className={`${LOP_O} border-ink bg-ink text-white shadow-2xl shadow-ink/30`}>
          <small className="text-xs font-medium text-white/60">{CHU.moHinh}</small>
          <b className="text-[0.9375rem] font-medium">{CHU.daHoc}</b>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/12">
            <i className="block h-full origin-left scale-x-0 rounded-full bg-brand transition-transform delay-400 duration-2000 ease-out group-data-[xem=true]/hinh:scale-x-100" />
          </div>
          <NutGoiY nenToi hd="hoi-thu" dangChon={daHoi} onClick={() => setDaHoi((h) => !h)} className="justify-self-start">
            {CHU.hoiThu}
          </NutGoiY>
          {/* Chỗ trả lời giữ sẵn hai dòng: chưa hỏi thì hiện phân quyền, hỏi rồi thì hiện câu trả lời và nguồn. */}
          <p aria-live="polite" className="min-h-[2.75em] text-xs leading-snug">
            {daHoi ? (
              <span key="tra-loi" className="block animate-hien-vao motion-reduce:animate-none">
                <span className="block text-white">{CHU.traLoi}</span>
                <span className="block text-white/60">{CHU.nguon}</span>
              </span>
            ) : (
              <span className="text-white/60">{CHU.phanQuyen}</span>
            )}
          </p>
        </div>
        <Noi />
        <div className={`${LOP_O} border-line bg-white`}>
          <small className="text-xs font-medium text-mute">{CHU.noiChay}</small>
          <div role="group" aria-label={CHU.noiChay} className="grid grid-cols-2 gap-1 rounded-xl bg-soft p-1 text-center text-[0.8125rem] text-txt">
            {DS_NOI_CHAY.map((n) => (
              <button
                key={n}
                type="button"
                data-hd={`noi-${n}`}
                aria-pressed={n === noiChay}
                onClick={() => setNoiChay(n)}
                className={cn(
                  "rounded-lg px-2 py-1.75 transition-colors focus-visible:outline-offset-0 motion-reduce:transition-none",
                  n === noiChay ? "bg-white font-medium text-ink shadow-sm" : "hover:text-ink",
                )}
              >
                {CHU.luaChon[n]}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="min-h-[2.75em] text-xs leading-snug text-txt">
            {CHU.moTaNoiChay[noiChay]}
          </p>
        </div>
      </div>
    </HuongDan>
  );
}
