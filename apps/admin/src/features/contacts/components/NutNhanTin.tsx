"use client";

import { useState, useTransition } from "react";
import { huyNhanTin, layEmailNhanTin } from "@/features/contacts/actions";
import { baoNoi } from "@/components/common/BaoNoi";
import { HopXacNhan } from "@/components/common/HopThoai";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_PHU } from "@/components/common/ui";
import { goiAnToan } from "@/lib/goi-an-toan";

/** Sao chép mọi email đang nhận tin (dán vào ô BCC). */
export function NutChepEmail({ so }: { so: number }) {
  const [dang, batDau] = useTransition();
  return (
    <button
      type="button"
      className={NUT_PHU}
      disabled={dang || !so}
      onClick={() =>
        batDau(async () => {
          const kq = await goiAnToan(layEmailNhanTin);
          if (!kq.ok) return baoNoi(kq.loi, true);
          try {
            await navigator.clipboard.writeText(kq.ds.join(", "));
            baoNoi(`Đã chép ${kq.ds.length} email.`);
          } catch {
            baoNoi("Trình duyệt không cho chép. Bấm lại lần nữa.", true);
          }
        })
      }
    >
      <BieuTuong ten="copy" />
      {dang ? "Đang lấy..." : `Sao chép ${so} email`}
    </button>
  );
}

/** Huỷ nhận tin thay khách (khách yêu cầu qua điện thoại, email). */
export function NutHuyNhanTin({ email }: { email: string }) {
  const [hoi, datHoi] = useState(false);
  return (
    <>
      <button type="button" className="rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap text-ink-2 transition hover:bg-loi-nhat hover:text-loi" onClick={() => datHoi(true)}>
        Huỷ nhận tin
      </button>
      {hoi ? (
        <HopXacNhan tieuDe="Huỷ nhận tin?" nut="Huỷ nhận tin" nguy lam={() => huyNhanTin(email)} dong={() => datHoi(false)}>
          <p>
            <b className="font-semibold break-all text-ink">{email}</b> sẽ không còn trong danh sách gửi bản tin. Dùng khi khách nhờ huỷ qua điện thoại, email.
          </p>
        </HopXacNhan>
      ) : null}
    </>
  );
}
