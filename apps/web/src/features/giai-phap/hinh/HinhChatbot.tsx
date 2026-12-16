"use client";

import { useState, type CSSProperties } from "react";
import { BongChat } from "@/components/ui/BongChat";
import { cn } from "@/lib/cn";
import { HuongDan, type BuocHuongDan } from "./HuongDan";
import { CuaSo, NutGoiY } from "./KhungHinh";

const KENH = ["Website", "Zalo OA", "Messenger"];

/** Chữ trong hình, gom một chỗ để sau này tách ra i18n. */
const CHU = {
  chonKenh: "Chọn kênh chat",
  goiY: "Bấm thử một câu hỏi của khách",
  daNhan: "Nhân viên đã nhận cuộc trò chuyện",
  huongDan: ["Khách hỏi trên Zalo", "AI trả lời từ kho kiến thức", "Câu khó chuyển nhân viên"],
};

/** Câu hỏi mẫu của khách và câu chatbot trả lời. `chuyenNguoi`: chatbot chuyển cho nhân viên. */
const CAU_HOI: { hoi: string; traLoi: string; chuyenNguoi?: boolean }[] = [
  {
    hoi: "Áo khoác size L màu xám còn không shop?",
    traLoi: "Còn 6 chiếc ạ. Giao nội thành 1 đến 2 ngày, phí ship 25.000 đ, đơn từ 500.000 đ được miễn phí.",
  },
  {
    hoi: "Ship ra Hà Nội bao nhiêu?",
    traLoi: "Ship ra Hà Nội 35.000 đ, nhận sau 2 đến 3 ngày. Đơn từ 500.000 đ được miễn phí ship.",
  },
  {
    hoi: "Mình muốn đổi đơn hôm qua sang size M",
    traLoi: "Đổi size cần kiểm đơn nên mình chuyển cho nhân viên, kèm mã đơn DH-24816 và yêu cầu của bạn.",
    chuyenNguoi: true,
  },
];

interface TinNhan {
  id: number;
  cuaToi: boolean;
  chu: string;
}

/** Lúc đầu: câu 1 rồi câu 3 (chuyển nhân viên), như một đoạn chat đang diễn ra. */
const TIN_BAN_DAU: TinNhan[] = [0, 2].flatMap((i, k) => {
  const c = CAU_HOI[i]!;
  return [
    { id: k * 2, cuaToi: true, chu: c.hoi },
    { id: k * 2 + 1, cuaToi: false, chu: c.traLoi },
  ];
});

/** Giữ 4 tin cuối: khung chat luôn cùng số bong bóng, không nhảy cỡ khi khách hỏi thêm. */
const SO_TIN = 4;

/**
 * Chatbot đa kênh của shop online. Chưa đụng vào: hướng dẫn tự chạy (chọn Zalo, hỏi, chatbot trả lời, câu khó chuyển nhân viên).
 * Khách tự bấm kênh hoặc câu hỏi mẫu: câu hỏi và câu trả lời nối vào cuộc trò chuyện. Ba kênh dùng chung kho kiến thức.
 */
export function HinhChatbot() {
  const [kenh, setKenh] = useState(0);
  const [tin, setTin] = useState(TIN_BAN_DAU);
  const [chuyenNguoi, setChuyenNguoi] = useState(true);

  const hoi = (i: number) => {
    const c = CAU_HOI[i];
    if (!c) return;
    setTin((cu) => {
      const id = (cu.at(-1)?.id ?? 0) + 1;
      return [...cu, { id, cuaToi: true, chu: c.hoi }, { id: id + 1, cuaToi: false, chu: c.traLoi }].slice(-SO_TIN);
    });
    setChuyenNguoi(Boolean(c.chuyenNguoi));
  };

  const buocHuongDan: BuocHuongDan[] = [
    { chu: CHU.huongDan[0] ?? "", dich: "kenh-1", lam: () => setKenh(1), dung: 900 },
    { chu: CHU.huongDan[1] ?? "", dich: "cau-1", lam: () => hoi(1), dung: 2400 },
    { chu: CHU.huongDan[2] ?? "", dich: "cau-2", lam: () => hoi(2), dung: 2800 },
  ];

  return (
    <HuongDan
      buoc={buocHuongDan}
      datLai={() => {
        setKenh(0);
        setTin(TIN_BAN_DAU);
        setChuyenNguoi(true);
      }}
      className="max-w-115"
    >
      <CuaSo>
        <div role="group" aria-label={CHU.chonKenh} className="flex flex-wrap gap-1.5 border-b border-line p-3">
          {KENH.map((k, i) => (
            <button
              key={k}
              type="button"
              data-hd={`kenh-${i}`}
              aria-pressed={i === kenh}
              onClick={() => setKenh(i)}
              className={cn(
                "rounded-full border px-3 py-1.25 text-[0.8125rem] transition-colors duration-300 focus-visible:outline-offset-1 motion-reduce:transition-none",
                i === kenh ? "border-ink bg-ink text-white" : "border-line text-txt hover:border-cham hover:text-ink",
              )}
            >
              {k}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="grid min-h-78 content-end gap-2.5 bg-soft/50 p-4">
          {tin.map((t, i) => {
            // Tin có sẵn lúc đầu hiện lần lượt khi cuộn tới; tin mới hiện ngay, câu trả lời theo sau.
            const moi = t.id >= TIN_BAN_DAU.length;
            return (
              <BongChat
                key={t.id}
                cuaToi={t.cuaToi}
                tt={moi ? 0 : i}
                className={cn(moi && "animate-hien-vao motion-reduce:animate-none", moi && !t.cuaToi && "[animation-delay:0.4s]")}
              >
                {t.chu}
              </BongChat>
            );
          })}
          <p
            className={cn(
              "hien-lan mt-1 flex items-center gap-2.5 justify-self-center text-[0.8125rem] text-thanh-cong-dam",
              !chuyenNguoi && "invisible",
            )}
            style={{ "--tt": 4 } as CSSProperties}
          >
            <i className="size-2 rounded-full bg-thanh-cong ring-[0.25rem] ring-thanh-cong/15" />
            {CHU.daNhan}
          </p>
        </div>
        <div role="group" aria-label={CHU.goiY} className="flex flex-wrap gap-1.5 border-t border-line p-3">
          {CAU_HOI.map((c, i) => (
            <NutGoiY key={c.hoi} hd={`cau-${i}`} onClick={() => hoi(i)}>
              {c.hoi}
            </NutGoiY>
          ))}
        </div>
      </CuaSo>
    </HuongDan>
  );
}
