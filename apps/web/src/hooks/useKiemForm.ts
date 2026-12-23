import { useState, type ChangeEvent, type FocusEvent } from "react";
import type { KetQuaO, LoiO } from "@kiosk-ai/shared/schema";

/** Đợi khách nhả chuột: câu báo hiện ngay lúc rời ô sẽ đẩy ô bên dưới đi, cú bấm vào ô đồng ý, nút gửi bị trượt. */
const CHO_NHA_CHUOT = 250;

/** Giá trị mọi ô của form. Ô chọn tệp còn trống coi như không có; ô đồng ý thành true/false. */
function docForm(form: HTMLFormElement): Record<string, unknown> {
  const d = new FormData(form);
  const o: Record<string, unknown> = Object.fromEntries([...d].filter(([, v]) => !(v instanceof File) || v.size > 0));
  return { ...o, dongY: d.get("dongY") === "on" };
}

type OCoTen = HTMLInputElement | HTMLTextAreaElement;
const laOCoTen = (x: unknown): x is OCoTen => (x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement) && x.name !== "";

/**
 * Kiểm form ở trình duyệt, dùng chung cho form tư vấn và form ứng tuyển. Đặt `suKien` lên thẻ <form>, `loi[tên ô]` đưa vào OForm, ODongY.
 * - Rời ô: kiểm ô đó. Bấm gửi (`kiem`): báo mọi ô sai một lượt, đưa con trỏ và cuộn tới ô sai đầu tiên.
 * - Đang báo lỗi mà sửa đúng thì câu báo mất ngay.
 * `napLuat` tải luật (zod) lúc cần, không nằm trong JS tải đầu. `chiKhiGui`: ô không kiểm lúc rời (vd CV, vì có thể điền link thay).
 */
export function useKiemForm<T>(napLuat: () => Promise<(giaTri: unknown) => KetQuaO<T>>, chiKhiGui: readonly string[] = []) {
  const [loi, setLoi] = useState<LoiO>({});

  async function kiemMotO(form: HTMLFormElement, ten: string) {
    const luat = await napLuat();
    const cau = luat(docForm(form)).loi[ten];
    setLoi(({ [ten]: _cu, ...con }) => (cau ? { ...con, [ten]: cau } : con));
  }

  const suKien = {
    onBlur(e: FocusEvent<HTMLFormElement>) {
      const o: unknown = e.target;
      const form = e.currentTarget;
      if (!laOCoTen(o) || chiKhiGui.includes(o.name)) return;
      // Chuyển sang cửa sổ khác: con trỏ vẫn ở ô này. Bấm nút đóng popup khi ô còn trống: không cần nhắc.
      if (document.activeElement === o || (!o.value && e.relatedTarget && !form.contains(e.relatedTarget))) return;
      window.setTimeout(() => void kiemMotO(form, o.name), CHO_NHA_CHUOT);
    },
    onChange(e: ChangeEvent<HTMLFormElement>) {
      const o: unknown = e.target;
      const form = e.currentTarget;
      if (!laOCoTen(o)) return;
      if (o.type === "file" && o.value) return void kiemMotO(form, o.name);
      if (Object.keys(loi).length === 0) return;
      void napLuat().then((luat) => {
        const moi = luat(docForm(form)).loi;
        setLoi((cu) => Object.fromEntries(Object.keys(cu).flatMap((k) => (moi[k] ? [[k, moi[k]]] : []))));
      });
    },
  };

  /** Kiểm cả form lúc bấm gửi. Có ô sai thì trả null. */
  async function kiem(form: HTMLFormElement): Promise<T | null> {
    const kq = (await napLuat())(docForm(form));
    setLoi(kq.loi);
    if (kq.duLieu) return kq.duLieu;
    const dau = [...form.elements].find((o) => laOCoTen(o) && kq.loi[o.name]);
    if (dau instanceof HTMLElement) {
      dau.focus({ preventScroll: true });
      dau.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return null;
  }

  return { loi, suKien, kiem };
}
