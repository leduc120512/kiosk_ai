"use client";

import { useState, useTransition } from "react";
import { huyNhanTin, layEmailNhanTin } from "@/features/contacts/actions";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_PHU } from "@/components/common/ui";

/** Sao chép mọi email đang nhận tin (dán vào ô BCC). */
export function NutChepEmail({ so }: { so: number }) {
  const [dang, batDau] = useTransition();
  const [chu, datChu] = useState("");
  return (
    <button
      type="button"
      className={NUT_PHU}
      disabled={dang || !so}
      onClick={() =>
        batDau(async () => {
          const kq = await layEmailNhanTin();
          if (!kq.ok) return datChu(kq.loi);
          await navigator.clipboard.writeText(kq.ds.join(", ")).catch(() => undefined);
          datChu(`Đã chép ${kq.ds.length} email`);
        })
      }
    >
      <BieuTuong ten="copy" />
      {chu || `Sao chép ${so} email đang nhận`}
    </button>
  );
}

/** Huỷ nhận tin thay khách (khách yêu cầu qua điện thoại, email). Bấm hai lần để chắc. */
export function NutHuyNhanTin({ email }: { email: string }) {
  const [hoi, datHoi] = useState(false);
  const { dang, tb, chay } = useHanhDong();
  if (tb && !tb.loi) return <DongThongBao tb={tb} />;
  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-2">
      {hoi ? (
        <>
          <span className="text-xs text-ink-2">Khách sẽ không nhận bản tin nữa.</span>
          <button type="button" disabled={dang} className="text-xs font-semibold text-loi hover:underline" onClick={() => chay(() => huyNhanTin(email))}>
            Huỷ nhận tin
          </button>
          <button type="button" className="text-xs text-ink-2 hover:underline" onClick={() => datHoi(false)}>
            Thôi
          </button>
        </>
      ) : (
        <button type="button" className="text-xs font-medium text-loi hover:underline" onClick={() => datHoi(true)}>
          Huỷ thay khách
        </button>
      )}
      <DongThongBao tb={tb} />
    </span>
  );
}
