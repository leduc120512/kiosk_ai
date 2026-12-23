"use client";

import { useState, type FormEvent } from "react";
import { LoiApi } from "@kiosk-ai/shared/services";
import type { KetQuaGui, ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { CV_DUOI_NHAN, UNG_TUYEN_TOI_DA } from "@kiosk-ai/shared/utils";
import { NetBieuTuong } from "@/components/ui/BieuTuong";
import { LOP_O_NHAP } from "@/components/ui/lop-o-nhap";
import { NutBam } from "@/components/ui/NutBam";
import { OBay } from "@/components/ui/OBay";
import { OChon } from "@/components/ui/OChon";
import { ODongY, OForm } from "@/components/ui/OForm";
import { useKiemForm } from "@/hooks/useKiemForm";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { guiDuLieu } from "@/lib/gui-du-lieu";
import { kemForm } from "@/lib/kem-form";

const LOP_NHAN = "grid min-w-0 gap-1.5 text-sm font-medium text-txt";
/** CV để trống thì chưa báo lúc rời ô: khách có thể điền link hồ sơ ở ô kế tiếp. */
const CHI_KHI_GUI = ["cv"] as const;

interface FormUngTuyenProps {
  ds: Pick<ViTriTuyenDung, "id" | "ten">[];
  viTriDau: string;
  idTieuDe: string;
  dong: () => void;
}

/** Form ứng tuyển kèm CV, gửi về backend (/website/cong/tuyen-dung/ho-so). Nguồn tĩnh thì báo thật là hồ sơ chưa được gửi. */
export function FormUngTuyen({ ds, viTriDau, idTieuDe, dong }: FormUngTuyenProps) {
  const [viTri, setViTri] = useState(viTriDau);
  const { loi, suKien, kiem } = useKiemForm(async () => (await import("@kiosk-ai/shared/schema")).kiemHoSoUngTuyen, CHI_KHI_GUI);
  /** Câu báo khi gửi không được (mạng, máy chủ). Lỗi từng ô nằm ở `loi`. */
  const [loiGui, setLoiGui] = useState("");
  const [tenTep, setTenTep] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const [ketQua, setKetQua] = useState<KetQuaGui | null>(null);

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoiGui("");
    setDangGui(true);
    try {
      const duLieu = await kiem(form);
      if (!duLieu) return;
      const { cv, dongY: _dongY, ...hoSo } = duLieu;
      setKetQua(await guiDuLieu.guiHoSoUngTuyen({ ...hoSo, cv: cv instanceof File ? cv : undefined }, kemForm(form)));
    } catch (err: unknown) {
      setLoiGui(err instanceof LoiApi && err.trangThai < 500 ? err.message : chu("Chưa gửi được, bạn thử lại sau ít phút."));
    } finally {
      setDangGui(false);
    }
  }

  if (ketQua) {
    return (
      <div role="status" className="grid justify-items-start gap-3">
        <h2 id={idTieuDe} className="text-xl sm:text-2xl">
          {chu("Đã nhận hồ sơ")}
        </h2>
        <p className="text-txt">{chu("Cảm ơn bạn. Chúng tôi sẽ phản hồi trong 5 ngày làm việc.")}</p>
        <NutBam kieu="vien" onClick={dong}>
          {chu("Đóng")}
        </NutBam>
      </div>
    );
  }

  return (
    <form onSubmit={gui} {...suKien} noValidate className="grid gap-3.5">
      <div className="pr-10">
        <h2 id={idTieuDe} className="text-xl sm:text-2xl">
          {chu("Ứng tuyển")}
        </h2>
        <p className="mt-1 text-sm text-mute">{chu("Điền thông tin, chúng tôi phản hồi trong 5 ngày làm việc.")}</p>
      </div>
      <OChon
        ten="viTri"
        nhan={chu("Vị trí ứng tuyển")}
        ds={[...ds.map((v) => ({ giaTri: v.id, nhan: v.ten })), { giaTri: "", nhan: chu("Ứng tuyển chung, chưa chọn vị trí") }]}
        giaTri={viTri}
        onDoi={setViTri}
      />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <OForm ten="hoTen" nhan={chu("Họ và tên")} batBuoc loi={loi.hoTen} className={LOP_NHAN}>
          {(o) => <input {...o} maxLength={UNG_TUYEN_TOI_DA.hoTen} autoComplete="name" placeholder={chu("Nguyễn Văn A")} className={LOP_O_NHAP} />}
        </OForm>
        <OForm ten="soDienThoai" nhan={chu("Số điện thoại")} batBuoc loi={loi.soDienThoai} className={LOP_NHAN}>
          {(o) => <input {...o} maxLength={UNG_TUYEN_TOI_DA.soDienThoai} inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" className={LOP_O_NHAP} />}
        </OForm>
      </div>
      <OForm ten="email" nhan="Email" batBuoc loi={loi.email} className={LOP_NHAN}>
        {(o) => <input {...o} type="email" maxLength={UNG_TUYEN_TOI_DA.email} autoComplete="email" placeholder={chu("ban@email.com")} className={LOP_O_NHAP} />}
      </OForm>
      <OForm ten="cv" nhan={chu("CV của bạn")} loi={loi.cv} className={LOP_NHAN}>
        {(o) => (
          <span
            className={cn(
              "relative flex min-h-13 min-w-0 items-center gap-3 rounded-lg border px-3.5 font-normal transition focus-within:border-brand focus-within:ring-[0.1875rem] focus-within:ring-brand/15 hover:border-brand",
              tenTep ? "border-brand text-ink" : "border-dashed border-cham text-mute",
              loi.cv && "border-loi focus-within:border-loi",
            )}
          >
            <NetBieuTuong khoa="chungtu" className="stroke-brand" />
            {/* Ô chọn tệp thật phủ lên trên, trong suốt. */}
            <input
              {...o}
              type="file"
              accept={CV_DUOI_NHAN.join(",")}
              onChange={(e) => setTenTep(e.target.files?.[0]?.name ?? "")}
              className="absolute inset-0 w-full cursor-pointer opacity-0"
            />
            <span className="min-w-0 truncate">{tenTep || chu("Chọn tệp PDF hoặc Word, tối đa 5 MB")}</span>
          </span>
        )}
      </OForm>
      <OForm ten="lienKet" nhan={chu("Hoặc link hồ sơ")} loi={loi.lienKet} className={LOP_NHAN}>
        {(o) => <input {...o} type="url" maxLength={UNG_TUYEN_TOI_DA.lienKet} inputMode="url" placeholder={chu("GitHub, LinkedIn, trang cá nhân")} className={LOP_O_NHAP} />}
      </OForm>
      <OForm ten="gioiThieu" nhan={chu("Giới thiệu ngắn")} loi={loi.gioiThieu} className={LOP_NHAN}>
        {(o) => (
          <textarea {...o} maxLength={UNG_TUYEN_TOI_DA.gioiThieu} rows={3} placeholder={chu("Bạn đã làm gì, muốn làm gì ở Kiosk AI")} className={`${LOP_O_NHAP} py-2.5`} />
        )}
      </OForm>
      <ODongY loi={loi.dongY} className="text-sm">
        {chu("Tôi đồng ý để Kiosk AI lưu hồ sơ này để liên hệ tuyển dụng.")}
      </ODongY>
      <OBay />
      {loiGui ? (
        <p role="alert" className="text-sm text-loi">
          {loiGui}
        </p>
      ) : null}
      <NutBam type="submit" disabled={dangGui} className="min-h-12 w-full text-base">
        {dangGui ? chu("Đang gửi...") : chu("Gửi hồ sơ")}
      </NutBam>
    </form>
  );
}
