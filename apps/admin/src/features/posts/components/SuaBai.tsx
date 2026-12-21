"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Video } from "@kiosk-ai/shared/types";
import { doiTrangThaiBai, luuBai, type BaiGui } from "@/features/posts/actions";
import { CHU_DE_BAI, KHOA_BIEU_TUONG, MAU_BIA, taoSlug, TT_BAI } from "@/lib/trang-thai";
import type { TrangThaiBai } from "@/lib/kieu";
import { ChonAnh, type AnhChon } from "@/features/media/components/ChonAnh";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { VaoDauTrang } from "@/components/layout/VaoDauTrang";
import { NHAN_O, NUT_CHINH, NUT_PHU, O_NHAP, THE } from "@/components/common/ui";

/** Nút viền đỏ ở đầu trang (như nút Xoá của ERP). */
const NUT_XOA = "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-loi/40 bg-the px-4 text-sm font-medium text-loi transition hover:bg-loi-nhat disabled:cursor-not-allowed disabled:opacity-40";
/** Tiêu đề nhóm nhỏ trong cột thông tin. */
const NHOM = "text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase";

function Dem({ v, max }: { v: string; max: number }) {
  return <span className={`float-right font-normal tabular-nums ${v.length > max ? "text-loi" : "text-ink-3"}`}>{v.length}/{max}</span>;
}

/** Một dòng "nhãn: giá trị" trong cột thông tin. */
function Dong({ nhan, children }: { nhan: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-7 items-center justify-between gap-3 text-sm">
      <dt className="text-ink-2">{nhan}</dt>
      <dd className="text-right font-medium text-ink">{children}</dd>
    </div>
  );
}

/** Ô bật tắt dạng hàng: chữ bên trái, ô tích bên phải. */
function Bat({ ten, phu, bat, doi }: { ten: string; phu?: string; bat: boolean; doi: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-ink">
      <span>
        {ten}
        {phu ? <span className="block text-xs text-ink-3">{phu}</span> : null}
      </span>
      <input type="checkbox" className="h-4 w-4 shrink-0 accent-brand" checked={bat} onChange={(e) => doi(e.target.checked)} />
    </label>
  );
}

/** Các ô của video bài: mã YouTube hoặc tệp mp4 trong public/video của web, ảnh chờ chọn từ thư viện, thời lượng tính giây. */
function SuaVideo({ v, dsAnh, doi }: { v: Video; dsAnh: AnhChon[]; doi: (v: Video) => void }) {
  const dat = <K extends keyof Video>(k: K, x: Video[K]) => doi({ ...v, [k]: x });
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="v-ten" className={NHAN_O}>
          Tên video <span className="text-loi">*</span>
        </label>
        <input id="v-ten" className={O_NHAP} value={v.ten} onChange={(e) => dat("ten", e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="v-yt" className={NHAN_O}>
            Mã YouTube
          </label>
          <input id="v-yt" className={`${O_NHAP} font-mono`} value={v.youtube ?? ""} onChange={(e) => dat("youtube", e.target.value.trim())} placeholder="11 ký tự" />
        </div>
        <div>
          <label htmlFor="v-tg" className={NHAN_O}>
            Thời lượng (giây)
          </label>
          <input id="v-tg" type="number" min={1} className={`${O_NHAP} tabular-nums`} value={v.thoiLuong || ""} onChange={(e) => dat("thoiLuong", Number(e.target.value))} />
        </div>
      </div>
      <div>
        <label htmlFor="v-tep" className={NHAN_O}>
          Hoặc tệp mp4 của web
        </label>
        <input id="v-tep" className={`${O_NHAP} font-mono`} value={v.tep ?? ""} disabled={!!v.youtube} onChange={(e) => dat("tep", e.target.value.trim())} placeholder="/video/ten-tep.mp4" />
        {v.youtube ? <p className="mt-1 text-xs text-ink-3">Có mã YouTube thì web phát YouTube, bỏ tệp.</p> : null}
      </div>
      <div>
        <p className={NHAN_O}>
          Ảnh chờ video <span className="text-loi">*</span>
        </p>
        <ChonAnh ds={dsAnh} giaTri={v.anhBia} doi={(duong) => dat("anhBia", duong)} />
      </div>
      <div>
        <label htmlFor="v-gc" className={NHAN_O}>
          Dòng nhỏ dưới video
        </label>
        <input id="v-gc" className={O_NHAP} value={v.ghiChu ?? ""} onChange={(e) => dat("ghiChu", e.target.value)} />
      </div>
    </div>
  );
}

/**
 * Soạn, sửa một bài viết theo bố cục màn chi tiết của ERP: cột trái là thẻ "Thông tin bài viết"
 * (trạng thái, ngày, lượt xem, chuyên mục, tác giả, ảnh đại diện, video), giữa là phần soạn.
 * Nút Lưu, Đăng, Ẩn, Xóa nằm ở đầu trang. Nội dung: mỗi đoạn cách nhau một dòng trống (web hiện từng đoạn).
 */
export function SuaBai({
  slugCu,
  dau,
  trangThai,
  ngayDang,
  suaLuc,
  luotXem,
  dsAnh,
  urlWeb,
}: {
  slugCu: string | null;
  dau: BaiGui;
  trangThai: TrangThaiBai;
  ngayDang: string;
  suaLuc: string;
  luotXem: number;
  dsAnh: AnhChon[];
  urlWeb: string;
}) {
  const r = useRouter();
  const [b, datB] = useState(dau);
  const [tuSlug, datTuSlug] = useState(!slugCu);
  const [dang, batDau] = useTransition();
  const [tb, datTb] = useState<{ loi: boolean; chu: string } | null>(null);
  const [hoiXoa, datHoiXoa] = useState(false);
  const daXoa = trangThai === "da-xoa";
  const doi = JSON.stringify(b) !== JSON.stringify(dau);
  const dat = <K extends keyof BaiGui>(k: K, v: BaiGui[K]) => datB((x) => ({ ...x, [k]: v, ...(k === "tieuDe" && tuSlug ? { slug: taoSlug(String(v)) } : {}) }));

  const luu = (dangBai: boolean) =>
    batDau(async () => {
      const kq = await luuBai(slugCu, b, dangBai);
      if (!kq.ok) return datTb({ loi: true, chu: kq.loi });
      datTb({ loi: false, chu: kq.thongBao });
      if (kq.id !== slugCu) r.replace(`/bai-viet/${kq.id}`);
      else r.refresh();
    });
  const doiTT = (viec: "an" | "xoa" | "khoi-phuc") =>
    batDau(async () => {
      if (!slugCu) return;
      const kq = await doiTrangThaiBai([slugCu], viec);
      datTb(kq.ok ? { loi: false, chu: kq.thongBao ?? "Xong." } : { loi: true, chu: kq.loi });
      datHoiXoa(false);
      r.refresh();
    });

  const soDoan = b.noiDung.split(/\n\s*\n/).filter((d) => d.trim()).length;
  const tieuDeSeo = b.tieuDe || "Tiêu đề bài viết";
  return (
    <div className="space-y-4">
      <VaoDauTrang>
        {doi && !daXoa ? <span className="rounded-full bg-warn-nhat px-2.5 py-1 text-xs font-medium text-warn">Chưa lưu</span> : null}
        {daXoa ? (
          <button type="button" className={NUT_CHINH} disabled={dang} onClick={() => doiTT("khoi-phuc")}>
            <BieuTuong ten="hoan-tac" />
            Khôi phục bài viết
          </button>
        ) : (
          <>
            {trangThai === "da-dang" ? (
              <button type="button" className={NUT_PHU} disabled={dang} onClick={() => doiTT("an")} title="Gỡ bài khỏi website, giữ nguyên nội dung">
                <BieuTuong ten="eye" />
                Ẩn khỏi website
              </button>
            ) : null}
            {slugCu ? (
              <button type="button" className={NUT_XOA} disabled={dang} onClick={() => datHoiXoa(true)}>
                <BieuTuong ten="trash" />
                Xóa
              </button>
            ) : null}
            {trangThai !== "da-dang" ? (
              <button type="button" className={NUT_PHU} disabled={dang} onClick={() => luu(false)}>
                Lưu nháp
              </button>
            ) : null}
            <button type="button" className={NUT_CHINH} disabled={dang} onClick={() => luu(true)}>
              {dang ? "Đang lưu..." : trangThai === "da-dang" ? "Cập nhật" : trangThai === "an" ? "Đăng lại" : "Đăng bài"}
            </button>
          </>
        )}
      </VaoDauTrang>

      {daXoa ? <p className="rounded-lg border border-loi/30 bg-loi-nhat px-4 py-2.5 text-sm text-loi">Bài này đã bị xóa và gỡ khỏi website. Chỉ xem được; khôi phục để sửa (bài về Nháp).</p> : null}
      {trangThai === "an" ? <p className="rounded-lg border border-line bg-soft px-4 py-2.5 text-sm text-ink-2">Bài đang ẩn khỏi website. Bấm “Đăng lại” để hiện lại.</p> : null}
      {hoiXoa && slugCu && !daXoa ? (
        <div role="alertdialog" aria-label="Xác nhận xóa bài" className="flex flex-wrap items-center gap-3 rounded-lg border border-loi/30 bg-loi-nhat px-4 py-2.5 text-sm text-loi">
          <span className="flex-1">Bài gỡ khỏi website, chuyển vào mục Đã xóa. Vẫn khôi phục được.</span>
          <button type="button" className={`${NUT_XOA} h-8 px-3`} disabled={dang} onClick={() => doiTT("xoa")}>
            Xóa bài
          </button>
          <button type="button" className={`${NUT_PHU} h-8 px-3`} onClick={() => datHoiXoa(false)}>
            Thôi
          </button>
        </div>
      ) : null}
      {tb ? (
        <p role="status" className={`rounded-lg px-4 py-2.5 text-sm ${tb.loi ? "bg-loi-nhat text-loi" : "bg-ok-nhat text-ok"}`}>
          {tb.chu}
        </p>
      ) : null}

      <fieldset disabled={daXoa} className="grid min-w-0 items-start gap-4 sm:grid-cols-[19rem_minmax(0,1fr)]">
        {/* Cột trái: thông tin bài viết */}
        <aside className={`${THE} overflow-hidden`}>
          <h2 className="flex items-center gap-2 border-b border-line px-4 py-3 font-semibold text-ink">
            <span className="text-brand-chu">
              <BieuTuong ten="bai" />
            </span>
            Thông tin bài viết
          </h2>
          <div className="space-y-4 px-4 py-4">
            <dl className="space-y-1.5">
              <Dong nhan="Trạng thái">
                <NhanTrangThai nhan={TT_BAI[trangThai]} />
              </Dong>
              <Dong nhan="Ngày đăng">{ngayDang ? <span className="tabular-nums">{ngayDang}</span> : <span className="font-normal text-ink-3">Chưa đăng</span>}</Dong>
              <Dong nhan="Lượt xem">
                <span className="tabular-nums">{luotXem.toLocaleString("vi-VN")}</span>
              </Dong>
            </dl>
            <div className="space-y-3 border-t border-line-nhat pt-4">
              <div>
                <label htmlFor="b-cm" className={NHAN_O}>
                  Chuyên mục
                </label>
                <select id="b-cm" className={O_NHAP} value={b.chuDe} onChange={(e) => dat("chuDe", e.target.value)}>
                  {CHU_DE_BAI.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="b-tg" className={NHAN_O}>
                  Tác giả
                </label>
                <input id="b-tg" className={O_NHAP} value={b.tacGia} onChange={(e) => dat("tacGia", e.target.value)} />
              </div>
              <Bat ten="Ghim Nổi bật ở trang Tin tức" bat={b.noiBat} doi={(v) => dat("noiBat", v)} />
              <Bat ten="Ẩn khỏi Google" phu="Vẫn xem được trên web, không vào sitemap" bat={b.khongIndex} doi={(v) => dat("khongIndex", v)} />
            </div>
            <div className="space-y-2 border-t border-line-nhat pt-4">
              <p className={NHOM}>Ảnh đại diện</p>
              <ChonAnh ds={dsAnh} giaTri={b.anh} doi={(duong, alt) => datB((x) => ({ ...x, anh: duong, moTaAnh: duong ? x.moTaAnh || alt : "" }))} />
              {b.anh ? (
                <div>
                  <label htmlFor="b-alt" className={NHAN_O}>
                    Mô tả ảnh (alt) <span className="text-loi">*</span>
                  </label>
                  <input id="b-alt" className={O_NHAP} value={b.moTaAnh} onChange={(e) => dat("moTaAnh", e.target.value)} />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="b-bt" className={NHAN_O}>
                      Biểu tượng bìa
                    </label>
                    <select id="b-bt" className={O_NHAP} value={b.bieuTuong} onChange={(e) => dat("bieuTuong", e.target.value)}>
                      {KHOA_BIEU_TUONG.map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="b-mb" className={NHAN_O}>
                      Màu bìa
                    </label>
                    <select id="b-mb" className={O_NHAP} value={b.mauBia} onChange={(e) => dat("mauBia", e.target.value)}>
                      {Object.entries(MAU_BIA).map(([k, t]) => (
                        <option key={k} value={k}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="col-span-2 text-xs text-ink-3">Chưa có ảnh thì web vẽ bìa bằng biểu tượng, màu này.</p>
                </div>
              )}
            </div>
            <div className="space-y-3 border-t border-line-nhat pt-4">
              <Bat
                ten="Video"
                phu="Phát ngay tại ảnh bìa, trong bài và ở thẻ bài"
                bat={!!b.video}
                doi={(v) => dat("video", v ? { ten: b.tieuDe, tep: "", youtube: "", anhBia: b.anh, thoiLuong: 0, ghiChu: "" } : null)}
              />
              {b.video ? <SuaVideo v={b.video} dsAnh={dsAnh} doi={(v) => dat("video", v)} /> : null}
            </div>
          </div>
          <div className="flex items-end justify-between gap-3 border-t border-line bg-soft/50 px-4 py-3">
            <div className="min-w-0">
              <p className={`truncate text-xs font-medium text-ink ${slugCu ? "font-mono" : ""}`}>{slugCu ? `/tin-tuc/${dau.slug}` : "Bài mới, chưa lưu"}</p>
              <p className="text-xs text-ink-3">{b.chuDe}</p>
            </div>
            {suaLuc ? <p className="shrink-0 text-right text-xs text-ink-3 tabular-nums">Sửa {suaLuc}</p> : null}
          </div>
        </aside>

        {/* Giữa: phần soạn */}
        <div className="min-w-0 space-y-4">
          <section className={`${THE} space-y-4 p-5`}>
            <div>
              <label htmlFor="b-td" className={NHAN_O}>
                Tiêu đề bài viết <span className="text-loi">*</span>
                <Dem v={b.tieuDe} max={150} />
              </label>
              <input id="b-td" maxLength={150} className={`${O_NHAP} text-base font-semibold`} value={b.tieuDe} onChange={(e) => dat("tieuDe", e.target.value)} placeholder="Nhập tiêu đề" />
            </div>
            <div>
              <label htmlFor="b-slug" className={NHAN_O}>
                Đường dẫn
              </label>
              <div className="flex items-center overflow-hidden rounded-lg border border-line bg-the focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30">
                <span className="border-r border-line bg-soft px-3 py-2 text-sm text-ink-2">/tin-tuc/</span>
                <input
                  id="b-slug"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm text-ink focus:outline-none"
                  value={b.slug}
                  onChange={(e) => {
                    datTuSlug(false);
                    dat("slug", e.target.value);
                  }}
                />
              </div>
              {slugCu && trangThai === "da-dang" && taoSlug(b.slug) !== dau.slug ? <p className="mt-1 text-xs text-warn">Đổi đường dẫn bài đang đăng thì link cũ (đã chia sẻ, Google) sẽ hỏng.</p> : null}
            </div>
            <div>
              <label htmlFor="b-tt" className={NHAN_O}>
                Mô tả ngắn (sapo)
                <Dem v={b.tomTat} max={250} />
              </label>
              <textarea id="b-tt" rows={3} maxLength={250} className={O_NHAP} value={b.tomTat} onChange={(e) => dat("tomTat", e.target.value)} placeholder="Hiện ở danh sách tin và trên Google" />
            </div>
            <div>
              <p className={`${NHOM} mb-1.5`}>Xem trước trên Google</p>
              <div className="rounded-lg border border-line-nhat bg-soft/60 px-4 py-3">
                <p className="truncate text-xs text-ink-2">
                  {urlWeb.replace(/^https?:\/\//, "")} › tin-tuc › {b.slug || "..."}
                </p>
                <p className="truncate text-[0.9375rem] text-brand-chu">{tieuDeSeo} | Kiosk AI</p>
                <p className="line-clamp-2 text-xs text-ink-2">{b.tomTat || "Mô tả sẽ hiện ở đây..."}</p>
              </div>
            </div>
          </section>
          <section className={`${THE} space-y-2 p-5`}>
            <label htmlFor="b-nd" className="flex items-center justify-between font-semibold text-ink">
              Nội dung
              <span className="text-xs font-normal text-ink-3">{soDoan} đoạn · cách đoạn bằng một dòng trống</span>
            </label>
            <textarea id="b-nd" rows={18} className={`${O_NHAP} leading-relaxed`} value={b.noiDung} onChange={(e) => dat("noiDung", e.target.value)} />
            <p className="text-xs text-ink-3">Web hiện mỗi đoạn thành một khối chữ. Tiêu đề mục, danh sách, ảnh giữa bài làm khi web có trình đọc định dạng.</p>
          </section>
        </div>
      </fieldset>
    </div>
  );
}
