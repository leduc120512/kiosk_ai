import { VIDEO_TOI_DA } from "@kiosk-ai/shared/utils";
import { goiAnToan } from "@/lib/goi-an-toan";
import { moTaiVideo, taiPhanVideo, xongTaiVideo } from "./actions";

/** Số giây của video, đọc ngay trên máy. null: trình duyệt không phát được tệp này. */
function docThoiLuong(tep: File): Promise<number | null> {
  return new Promise((xong) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(tep);
    const tra = (s: number | null) => {
      URL.revokeObjectURL(url);
      xong(s);
    };
    v.preload = "metadata";
    // videoWidth 0: có tiếng nhưng không giải được hình (vd video HEVC của iPhone trên Chrome).
    v.onloadedmetadata = () => tra(v.videoWidth && Number.isFinite(v.duration) ? Math.max(1, Math.round(v.duration)) : null);
    v.onerror = () => tra(null);
    v.src = url;
  });
}

/** Tải một video .mp4 lên kho của backend theo từng phần, mỗi phần hỏng thì thử lại một lần. */
export async function taiVideo(tep: File, tienDo: (phanTram: number) => void): Promise<{ ok: true; duong: string; thoiLuong: number } | { ok: false; loi: string }> {
  if (!/\.mp4$/i.test(tep.name)) return { ok: false, loi: "Chỉ nhận video .mp4 (H.264)." };
  if (tep.size > VIDEO_TOI_DA)
    return { ok: false, loi: `Video nặng ${(tep.size / 1024 / 1024).toFixed(1)} MB, tối đa ${VIDEO_TOI_DA / 1024 / 1024} MB. Nén nhỏ lại, hoặc đưa lên YouTube rồi dán link.` };
  const thoiLuong = await docThoiLuong(tep);
  if (thoiLuong === null) return { ok: false, loi: "Trình duyệt không phát được video này. Xuất lại dạng MP4 (H.264) rồi tải lên." };
  const mo = await goiAnToan(() => moTaiVideo(tep.name, tep.size));
  if (!mo.ok) return mo;
  const so = Math.ceil(tep.size / mo.coPhan);
  for (let i = 0; i < so; i++) {
    const gui = () => {
      const fd = new FormData();
      fd.set("duong", mo.duong);
      fd.set("i", String(i));
      fd.set("tep", tep.slice(i * mo.coPhan, (i + 1) * mo.coPhan), "phan");
      return goiAnToan(() => taiPhanVideo(fd));
    };
    let kq = await gui();
    if (!kq.ok) kq = await gui();
    if (!kq.ok) return { ok: false, loi: kq.loi };
    tienDo(Math.round(((i + 1) / so) * 100));
  }
  const xong = await goiAnToan(() => xongTaiVideo(mo.duong));
  return xong.ok ? { ok: true, duong: mo.duong, thoiLuong } : { ok: false, loi: xong.loi };
}
