"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { KetQuaGui, ViTriTuyenDung } from "@kiosk-web/shared/types";
import { CV_DUOI_NHAN, kiemTraHoSoUngTuyen, loiTepCv } from "@kiosk-web/shared/utils";
import { NetBieuTuong } from "@/components/ui/BieuTuong";
import { LOP_O_NHAP } from "@/components/ui/lop-o-nhap";
import { NutBam } from "@/components/ui/NutBam";
import { OChon } from "@/components/ui/OChon";
import { cn } from "@/lib/cn";
import { guiDuLieu } from "@/lib/gui-du-lieu";

const LOP_NHAN = "grid min-w-0 gap-1.5 text-sm font-medium text-txt";

interface FormUngTuyenProps {
  ds: Pick<ViTriTuyenDung, "id" | "ten">[];
  viTriDau: string;
  idTieuDe: string;
  dong: () => void;
}

/** Form ứng tuyển kèm CV. Chưa có backend thì báo thật là hồ sơ chưa được gửi. */
export function FormUngTuyen({ ds, viTriDau, idTieuDe, dong }: FormUngTuyenProps) {
  const [viTri, setViTri] = useState(viTriDau);
  const [loi, setLoi] = useState("");
  const [tenTep, setTenTep] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const [ketQua, setKetQua] = useState<KetQuaGui | null>(null);

  function chonTep(e: ChangeEvent<HTMLInputElement>) {
    const tep = e.target.files?.[0];
    const loiTep = tep ? loiTepCv(tep) : null;
    if (loiTep) e.target.value = "";
    setLoi(loiTep ?? "");
    setTenTep(tep && !loiTep ? tep.name : "");
  }

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const kt = kiemTraHoSoUngTuyen(Object.fromEntries(new FormData(form)));
    if (!kt.hopLe) {
      setLoi(kt.loi);
      const o = kt.truong ? form.elements.namedItem(kt.truong) : null;
      if (o instanceof HTMLElement) o.focus();
      return;
    }
    setLoi("");
    setDangGui(true);
    try {
      setKetQua(await guiDuLieu.guiHoSoUngTuyen(kt.duLieu));
    } catch {
      setLoi("Chưa gửi được, bạn thử lại sau ít phút.");
    } finally {
      setDangGui(false);
    }
  }

  if (ketQua) {
    return (
      <div role="status" className="grid justify-items-start gap-3">
        <h2 id={idTieuDe} className="text-xl sm:text-2xl">
          {ketQua.chayThu ? "Hồ sơ chưa được gửi đi" : "Đã nhận hồ sơ"}
        </h2>
        <p className="text-txt">
          {ketQua.chayThu
            ? "Thông tin bạn điền hợp lệ, nhưng trang đang chạy thử nên chưa có nơi nhận hồ sơ. Mời bạn quay lại khi trang mở chính thức."
            : "Cảm ơn bạn. Chúng tôi sẽ phản hồi trong 5 ngày làm việc."}
        </p>
        <NutBam kieu="vien" onClick={dong}>
          Đóng
        </NutBam>
      </div>
    );
  }

  return (
    <form onSubmit={gui} noValidate className="grid gap-3.5">
      <div className="pr-10">
        <h2 id={idTieuDe} className="text-xl sm:text-2xl">
          Ứng tuyển
        </h2>
        <p className="mt-1 text-sm text-mute">Điền thông tin, chúng tôi phản hồi trong 5 ngày làm việc.</p>
      </div>
      <OChon
        ten="viTri"
        nhan="Vị trí ứng tuyển"
        ds={[...ds.map((v) => ({ giaTri: v.id, nhan: v.ten })), { giaTri: "", nhan: "Ứng tuyển chung, chưa chọn vị trí" }]}
        giaTri={viTri}
        onDoi={setViTri}
      />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className={LOP_NHAN}>
          Họ và tên
          <input name="hoTen" required autoComplete="name" placeholder="Nguyễn Văn A" className={LOP_O_NHAP} />
        </label>
        <label className={LOP_NHAN}>
          Số điện thoại
          <input name="soDienThoai" required inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" className={LOP_O_NHAP} />
        </label>
      </div>
      <label className={LOP_NHAN}>
        Email
        <input name="email" type="email" required autoComplete="email" placeholder="ban@email.com" className={LOP_O_NHAP} />
      </label>
      <label className={LOP_NHAN}>
        CV của bạn
        <span
          className={cn(
            "relative flex min-h-13 min-w-0 items-center gap-3 rounded-lg border px-3.5 font-normal transition focus-within:border-brand focus-within:ring-[0.1875rem] focus-within:ring-brand/15 hover:border-brand",
            tenTep ? "border-brand text-ink" : "border-dashed border-cham text-mute",
          )}
        >
          <NetBieuTuong khoa="chungtu" className="stroke-brand" />
          {/* Ô chọn tệp thật phủ lên trên, trong suốt. */}
          <input name="cv" type="file" accept={CV_DUOI_NHAN.join(",")} onChange={chonTep} className="absolute inset-0 w-full cursor-pointer opacity-0" />
          <span className="min-w-0 truncate">{tenTep || "Chọn tệp PDF hoặc Word, tối đa 5 MB"}</span>
        </span>
      </label>
      <label className={LOP_NHAN}>
        Hoặc link hồ sơ
        <input name="lienKet" type="url" inputMode="url" placeholder="GitHub, LinkedIn, trang cá nhân" className={LOP_O_NHAP} />
      </label>
      <label className={LOP_NHAN}>
        Giới thiệu ngắn
        <textarea name="gioiThieu" rows={3} placeholder="Bạn đã làm gì, muốn làm gì ở Kiosk AI" className={`${LOP_O_NHAP} py-2.5`} />
      </label>
      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-txt">
        <input name="dongY" type="checkbox" className="mt-0.5 size-4.5 flex-none accent-brand" />
        Tôi đồng ý để Kiosk AI lưu hồ sơ này để liên hệ tuyển dụng.
      </label>
      {loi ? (
        <p role="alert" className="text-sm text-loi">
          {loi}
        </p>
      ) : null}
      <NutBam type="submit" disabled={dangGui} className="min-h-12 w-full text-base">
        {dangGui ? "Đang gửi..." : "Gửi hồ sơ"}
      </NutBam>
    </form>
  );
}
