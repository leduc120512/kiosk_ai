import type { ComponentType, CSSProperties } from "react";
import { KhiHien } from "@/components/motion/KhiHien";
import { chu } from "@/lib/chu";

/*
 * Hình minh hoạ thấp cho slide "Xem AI làm việc ra sao" trên MOBILE (web dùng hoạt cảnh đầy đủ HoatCanh*).
 * SVG vẽ bằng màu token, chỉ vài chuyển động nhẹ, ngừng khi slide khuất (KhiHien).
 */

const tt = (thuTu: number) => ({ "--tt": thuTu }) as CSSProperties;

/** Phần mềm có nút được khoanh vàng, khung chat trả lời đè lên góc. */
function TroLy() {
  return (
    <svg viewBox="0 0 300 150" className="block w-full">
      <rect x="14" y="10" width="190" height="160" rx="12" className="fill-white" />
      <path d="M14 30V22a12 12 0 0 1 12-12h166a12 12 0 0 1 12 12v8z" className="fill-line" />
      <g className="fill-cham">
        <circle cx="28" cy="20" r="3" />
        <circle cx="38" cy="20" r="3" />
        <circle cx="48" cy="20" r="3" />
      </g>
      <rect x="28" y="42" width="60" height="9" rx="4" className="fill-ink" />
      <g className="fill-line">
        <rect x="28" y="61" width="34" height="8" rx="4" />
        <rect x="70" y="61" width="36" height="8" rx="4" />
      </g>
      <rect x="114" y="55" width="40" height="20" rx="6" className="origin-center animate-khoanh fill-white stroke-highlight stroke-3 [transform-box:fill-box]" />
      <rect x="121" y="62" width="26" height="6" rx="3" className="fill-ink" />
      <g className="fill-soft">
        <rect x="28" y="84" width="162" height="12" rx="4" />
        <rect x="28" y="102" width="162" height="12" rx="4" />
        <rect x="28" y="120" width="162" height="12" rx="4" />
      </g>
      <g className="hien-lan" style={tt(0.5)}>
        <rect x="164" y="46" width="124" height="94" rx="14" className="fill-brand" />
        <rect x="176" y="59" width="70" height="7" rx="3.5" className="fill-white/90" />
        <g className="fill-white/55">
          <rect x="176" y="75" width="98" height="6" rx="3" />
          <rect x="176" y="88" width="82" height="6" rx="3" />
        </g>
      </g>
      <g className="hien-lan" style={tt(1.2)}>
        <rect x="172" y="104" width="108" height="25" rx="8" className="fill-highlight-nhat" />
        <circle cx="185" cy="116.5" r="6.5" className="fill-highlight-dam" />
        <rect x="198" y="113.5" width="70" height="6" rx="3" className="fill-ink/70" />
      </g>
    </svg>
  );
}

/** Kiosk giữa sảnh: đọc CCCD bên trái, phiếu số in ra bên phải. */
function Kiosk() {
  return (
    <svg viewBox="0 0 300 150" className="block w-full">
      <rect x="98" y="8" width="96" height="170" rx="14" className="fill-brand-dam" />
      <rect x="106" y="16" width="80" height="86" rx="8" className="fill-white" />
      <circle cx="146" cy="44" r="16" className="fill-brand-nhat" />
      <g className="stroke-brand stroke-[3.5] [stroke-linecap:round]">
        <path d="M140 40v8" />
        <path d="M146 35v18" />
        <path d="M152 40v8" />
      </g>
      <rect x="118" y="71" width="56" height="6" rx="3" className="fill-cham" />
      <rect x="126" y="84" width="40" height="6" rx="3" className="fill-line" />
      <rect x="120" y="112" width="52" height="6" rx="3" className="fill-white/40" />
      <g className="hien-lan" style={tt(0.4)}>
        <rect x="20" y="56" width="66" height="42" rx="8" className="fill-white" />
        <rect x="28" y="66" width="18" height="22" rx="3" className="fill-brand-vien" />
        <g className="fill-line">
          <rect x="52" y="69" width="26" height="5" rx="2.5" />
          <rect x="52" y="80" width="20" height="5" rx="2.5" />
        </g>
        <text x="53" y="115" textAnchor="middle" fontSize="11" className="fill-brand-dam font-medium">
          CCCD
        </text>
      </g>
      <g className="hien-lan" style={tt(1.2)}>
        <g className="animate-troi">
          <rect x="206" y="44" width="74" height="74" rx="8" className="fill-white" />
          <text x="243" y="67" textAnchor="middle" fontSize="10" className="fill-mute">
            {chu("Số thứ tự")}
          </text>
          <text x="243" y="95" textAnchor="middle" fontSize="22" className="fill-brand font-semibold">
            A025
          </text>
          <path d="M214 106h58" className="stroke-cham stroke-[1.5] [stroke-dasharray:3_4]" />
        </g>
      </g>
    </svg>
  );
}

/** Hoá đơn bên trái, AI ở giữa, các ô của phiếu bên phải được điền lần lượt rồi tới nút Duyệt. */
function ChungTu() {
  return (
    <svg viewBox="0 0 300 150" className="block w-full">
      <g transform="rotate(-5 70 80)">
        <rect x="18" y="18" width="106" height="124" rx="8" className="fill-white" />
        <rect x="30" y="30" width="62" height="7" rx="3.5" className="fill-ink" />
        <g className="fill-line">
          <rect x="30" y="48" width="82" height="5" rx="2.5" />
          <rect x="30" y="60" width="64" height="5" rx="2.5" />
          <rect x="30" y="72" width="74" height="5" rx="2.5" />
          <rect x="30" y="84" width="52" height="5" rx="2.5" />
        </g>
        <rect x="30" y="112" width="82" height="12" rx="4" className="fill-highlight-nhat" />
        <rect x="74" y="115.5" width="32" height="5" rx="2.5" className="fill-ink/70" />
      </g>
      <path d="M130 80h42" className="stroke-brand-vien stroke-3 [stroke-dasharray:4_5] [stroke-linecap:round]" />
      <circle cx="151" cy="80" r="15" className="fill-brand" />
      <text x="151" y="84.5" textAnchor="middle" fontSize="12" className="fill-white font-semibold">
        AI
      </text>
      <rect x="178" y="12" width="110" height="132" rx="10" className="fill-white" />
      {[
        { y: 24, rong: 44 },
        { y: 51, rong: 34 },
        { y: 78, rong: 52 },
      ].map((o, i) => (
        <g key={o.y}>
          <rect x="190" y={o.y} width="38" height="4.5" rx="2.25" className="fill-cham" />
          <rect x="190" y={o.y + 8} width="86" height="13" rx="4" className="fill-brand-nhat stroke-brand-vien" />
          <rect x="196" y={o.y + 12.5} width={o.rong} height="4" rx="2" style={tt(i + 0.8)} className="hien-lan fill-brand" />
        </g>
      ))}
      <g className="hien-lan" style={tt(4)}>
        <rect x="232" y="113" width="44" height="20" rx="7" className="fill-thanh-cong-dam" />
        <text x="254" y="126.5" textAnchor="middle" fontSize="10" className="fill-white font-semibold">
          {chu("Duyệt")}
        </text>
      </g>
    </svg>
  );
}

const HINH: Record<string, ComponentType> = {
  "tro-ly-ai-trong-phan-mem": TroLy,
  "kiosk-ai-tu-phuc-vu": Kiosk,
  "ai-doc-chung-tu": ChungTu,
};

/** Giải pháp chưa có hình gọn thì không hiện khung. */
export function HinhGon({ slug, className }: { slug: string; className?: string }) {
  const Hinh = HINH[slug];
  if (!Hinh) return null;
  return (
    <KhiHien className={className}>
      <div className="overflow-hidden bg-linear-to-br from-brand-nhat to-brand-vien/70 px-3.5 pt-3.5">
        <Hinh />
      </div>
    </KhiHien>
  );
}
