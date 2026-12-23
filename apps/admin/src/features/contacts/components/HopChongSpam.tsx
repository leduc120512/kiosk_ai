import { LUAT_LUOT } from "@kiosk-ai/shared/utils";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CONG_CU } from "@/components/layout/Bang";
import { HopNoi } from "@/components/common/HopNoi";

/**
 * Nút "Chống spam" ở hàng công cụ trang Khách liên hệ: bấm mở hộp nổi có số lượt chặn 7 ngày qua theo loại
 * và các luật đang áp. Thay cho khối giải thích dài trước đây nằm giữa trang.
 */
export function HopChongSpam({ chan }: { chan: Record<string, number> }) {
  const tong = Object.values(chan).reduce((a, n) => a + n, 0);
  const loai = [
    { ten: "Gửi dồn", n: chan["qua-nhanh"] ?? 0 },
    { ten: "Bot", n: (chan["o-bay"] ?? 0) + (chan["dien-qua-nhanh"] ?? 0) },
    { ten: "Vào Rác", n: chan.rac ?? 0 },
    { ten: "Đăng nhập sai", n: chan["dang-nhap-sai"] ?? 0 },
  ];
  const lh = LUAT_LUOT["lien-he"];
  const dn = LUAT_LUOT["dang-nhap-sai"];
  return (
    <HopNoi
      nut={
        <span className={`${NUT_CONG_CU} cursor-pointer select-none`}>
          <BieuTuong ten="lock" className="h-4 w-4 text-ink-2" />
          Chống spam
          <span className="rounded-full bg-soft px-1.5 text-[0.6875rem] font-semibold text-ink-2 tabular-nums">{tong}</span>
          <BieuTuong ten="down" className="h-3.5 w-3.5 text-ink-3 transition group-open:rotate-180" />
        </span>
      }
    >
      <p className="font-semibold text-ink">
        7 ngày qua chặn <span className="tabular-nums">{tong}</span> lượt
      </p>
      <dl className="mt-3 grid grid-cols-4 divide-x divide-line rounded-lg border border-line">
        {loai.map((x) => (
          <div key={x.ten} className="px-2 py-2 text-center">
            <dt className="truncate text-[0.6875rem] text-ink-2">{x.ten}</dt>
            <dd className="text-base font-semibold text-ink tabular-nums">{x.n}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase">Luật đang áp</p>
      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-ink-2">
        <li>
          Mỗi địa chỉ mạng (IP) tối đa {LUAT_LUOT.chung.toiDa} lượt gửi mỗi phút; form liên hệ, nhận tin tối đa {lh.toiDa} lần mỗi {lh.cuaSoGiay / 60} phút, ứng tuyển {LUAT_LUOT["ho-so"].toiDa} lần. Quá thì khách thấy “Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.”
        </li>
        <li>Máy tự điền (bot), điền form dưới 3 giây: báo như đã nhận nhưng không lưu.</li>
        <li>Cùng số điện thoại gửi lại trong 24 giờ: gộp vào yêu cầu cũ (ghi ở lịch sử yêu cầu), không tạo yêu cầu mới.</li>
        <li>Tên có link, dãy số, chữ Nga, chữ Hán, mô tả nhiều link: vẫn lưu nhưng vào mục Rác (xem lại được, không mất khách thật).</li>
        <li>
          Đăng nhập trang quản trị sai {dn.toiDa} lần trong {dn.cuaSoGiay / 60} phút thì khoá IP đó tới hết thời gian.
        </li>
      </ul>
    </HopNoi>
  );
}
