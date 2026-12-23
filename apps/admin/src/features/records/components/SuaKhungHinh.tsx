"use client";

import { useEffect, useId, useState } from "react";
import Link from "@/components/common/Link";
import { LOAI_KHUNG, maYoutube, VIDEO_TOI_DA } from "@kiosk-ai/shared/utils";
import { baoNoi } from "@/components/common/BaoNoi";
import { NUT_CONG_CU_NHO } from "@/components/common/ui";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { layVideoChon, type VideoChon } from "@/features/media/actions";
import { taiVideo } from "@/features/media/tai-video";
import { laDoiTuong, NHAN, oNhap, type DoiTuong } from "@/features/records/o-sua";
import { anhXem } from "@/lib/duong-anh";
import { goiAnToan } from "@/lib/goi-an-toan";
import { TruongDuLieu } from "./TruongDuLieu";

type Loai = keyof typeof LOAI_KHUNG;
const MO_LOAI: Record<Loai, string> = {
  chu: "Hình minh hoạ có chữ như cũ",
  video: "Tự phát khi khách cuộn tới",
  anh: "Một ảnh đứng yên",
};
const CAC_LOAI = Object.keys(LOAI_KHUNG) as Loai[];
const chuoi = (x: unknown) => (typeof x === "string" ? x : "");

/** Nguồn video: tải tệp lên, chọn tệp đã có, hoặc dán link YouTube. Có link YouTube thì web phát từ YouTube. */
function NguonVideo({ v, goc, doi }: { v: DoiTuong; goc: DoiTuong; doi: (m: DoiTuong) => void }) {
  const id = useId();
  const [ds, datDs] = useState<VideoChon[]>([]);
  const [phanTram, datPhanTram] = useState<number | null>(null);
  const [loi, datLoi] = useState("");
  const tep = chuoi(v.tep);
  const youtube = chuoi(v.youtube);

  useEffect(() => {
    let con = true;
    void goiAnToan(layVideoChon).then((kq) => {
      if (con && kq.ok) datDs(kq.ds);
    });
    return () => {
      con = false;
    };
  }, []);

  const tai = async (t: File) => {
    datLoi("");
    datPhanTram(0);
    const kq = await taiVideo(t, datPhanTram);
    datPhanTram(null);
    if (!kq.ok) return datLoi(kq.loi);
    datDs((cu) => [{ duong: kq.duong, ten: kq.duong.split("/").pop() ?? "", kichThuoc: t.size }, ...cu]);
    doi({ tep: kq.duong, youtube: "", thoiLuong: kq.thoiLuong });
    baoNoi("Đã tải video lên. Lưu nháp rồi xuất bản để đưa lên web.");
  };

  return (
    <>
      <div className="min-w-0">
        <label htmlFor={`${id}-tep`} className={NHAN}>
          Tệp video
        </label>
        <div className="flex gap-2">
          <select id={`${id}-tep`} className={oNhap(tep !== chuoi(goc.tep))} value={tep} disabled={phanTram !== null} onChange={(e) => doi({ tep: e.target.value, ...(e.target.value ? { youtube: "" } : {}) })}>
            <option value="">Chưa chọn</option>
            {tep && !ds.some((x) => x.duong === tep) ? <option value={tep}>{tep.split("/").pop()}</option> : null}
            {ds.map((x) => (
              <option key={x.duong} value={x.duong}>
                {x.ten} ({(x.kichThuoc / 1024 / 1024).toFixed(1)} MB)
              </option>
            ))}
          </select>
          <label className={`${NUT_CONG_CU_NHO} h-9 shrink-0 cursor-pointer focus-within:ring-2 focus-within:ring-brand/40 ${phanTram !== null ? "pointer-events-none opacity-40" : ""}`}>
            <BieuTuong ten="tai-len" className="h-3.5 w-3.5" />
            {phanTram !== null ? `Đang tải ${phanTram}%` : "Tải video lên"}
            <input
              type="file"
              accept="video/mp4,.mp4"
              className="sr-only"
              disabled={phanTram !== null}
              onChange={(e) => {
                const t = e.target.files?.[0];
                e.target.value = "";
                if (t) void tai(t);
              }}
            />
          </label>
        </div>
        {loi ? (
          <p role="alert" className="mt-1 text-xs text-loi">
            {loi}
          </p>
        ) : (
          <p className="mt-1 text-xs text-ink-3">MP4 (H.264), khung ngang 16:9, tối đa {VIDEO_TOI_DA / 1024 / 1024} MB.</p>
        )}
      </div>
      <div className="min-w-0">
        <label htmlFor={`${id}-yt`} className={NHAN}>
          Hoặc link YouTube
        </label>
        <input id={`${id}-yt`} className={oNhap(youtube !== chuoi(goc.youtube))} value={youtube} placeholder="https://youtu.be/..." onChange={(e) => doi({ youtube: maYoutube(e.target.value) })} />
        <p className="mt-1 text-xs text-ink-3">Dán link, ô tự rút còn mã video. Có link này thì web phát từ YouTube, không dùng tệp.</p>
      </div>
    </>
  );
}

/** Chọn khung hình của giải pháp hiện chữ, video hay ảnh, và các ô của lựa chọn đó. Ô của lựa chọn khác vẫn giữ, đổi lại là có ngay. */
export function SuaKhungHinh({ ban, goc, doi }: { ban: DoiTuong; goc: DoiTuong; doi: (m: DoiTuong) => void }) {
  const ten = useId();
  const loai = CAC_LOAI.find((l) => l === ban.loaiKhung) ?? "chu";
  const video = laDoiTuong(ban.video) ? ban.video : {};
  const gocVideo = laDoiTuong(goc.video) ? goc.video : {};
  const doiVideo = (m: DoiTuong) => doi({ ...ban, video: { ...video, ...m } });
  const tep = chuoi(video.tep);

  const oVideo = (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
      <NguonVideo v={video} goc={gocVideo} doi={doiVideo} />
      {(["anhBia", "ten", "thoiLuong", "ghiChu"] as const).map((k) => (
        <TruongDuLieu key={k} khoa={k} cha={video} v={video[k] ?? (k === "thoiLuong" ? 0 : "")} goc={gocVideo[k]} doi={(m) => doiVideo({ [k]: m })} />
      ))}
      {tep && !video.youtube ? (
        <div className="min-w-0 sm:col-span-2">
          <p className={NHAN}>Xem thử</p>
          <video key={tep} src={anhXem(tep)} poster={anhXem(chuoi(video.anhBia)) || undefined} controls preload="none" className="aspect-video w-full max-w-md rounded-lg bg-soft" />
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="space-y-5 p-5">
      <fieldset>
        <legend className={NHAN}>Khung hình hiện</legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {CAC_LOAI.map((l) => (
            <label key={l} className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition ${l === loai ? "border-brand bg-brand-nhat" : "border-line bg-the hover:bg-soft"}`}>
              <input type="radio" name={ten} value={l} checked={l === loai} onChange={() => doi({ ...ban, loaiKhung: l })} className="mt-0.5 h-4 w-4 accent-brand" />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">{LOAI_KHUNG[l]}</span>
                <span className="block text-xs text-ink-2">{MO_LOAI[l]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {loai === "chu" ? (
        <p className="text-sm text-ink-2">
          Chữ trong hình minh hoạ sửa ở{" "}
          <Link href="/noi-dung/giai-phap" className="font-medium text-brand-chu hover:underline">
            Trang › Giải pháp dịch vụ
          </Link>
          . Giải pháp chưa có hình minh hoạ thì khung để trống.
        </p>
      ) : null}
      {loai === "anh" ? (
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          {(["anh", "moTaAnh"] as const).map((k) => (
            <TruongDuLieu key={k} khoa={k} cha={ban} v={ban[k] ?? ""} goc={goc[k]} doi={(m) => doi({ ...ban, [k]: m })} />
          ))}
        </div>
      ) : null}
      {loai === "video" ? (
        oVideo
      ) : (
        <details className="rounded-lg border border-line px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-ink">Video của nút “Xem video”</summary>
          <div className="pt-4">{oVideo}</div>
        </details>
      )}
    </div>
  );
}
