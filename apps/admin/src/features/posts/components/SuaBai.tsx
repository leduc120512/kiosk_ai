"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { chuBaiSchema, loiTheoO, TIEU_DE_TOI_DA, TOM_TAT_TOI_DA } from "@kiosk-ai/shared/schema";
import { timChuNhap } from "@kiosk-ai/shared/utils";
import type { Video } from "@kiosk-ai/shared/types";
import { doiTrangThaiBai, kiemDuongDan, luuBai, type BaiGui } from "@/features/posts/actions";
import { CHU_DE_BAI, KHOA_BIEU_TUONG, MAU_BIA, taoSlug, TEN_BIEU_TUONG, TT_BAI } from "@/lib/trang-thai";
import type { TrangThaiBai } from "@/lib/kieu";
import { ChonAnh, type AnhChon } from "@/features/media/components/ChonAnh";
import { baoNoi } from "@/components/common/BaoNoi";
import { CanhBaoRoi } from "@/components/common/CanhBaoRoi";
import { CanhBaoChuNhap } from "@/components/common/CanhBaoChuNhap";
import { LoiO, NhacDai, toiOSai } from "@/components/common/LoiO";
import { HopXacNhan } from "@/components/common/HopThoai";
import { MenuThaoTac, type MucThaoTac } from "@/components/common/MenuThaoTac";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { VaoDauTrang } from "@/components/layout/VaoDauTrang";
import { ThanhLuu } from "@/components/common/ThanhLuu";
import { NHAN_O, NUT_CHINH, O_NHAP, THE } from "@/components/common/ui";
import { XemGoogle } from "@/components/common/XemGoogle";
import { useTranhDe } from "@/components/common/tranh-de";
import { goiAnToan } from "@/lib/goi-an-toan";

/** Tiêu đề nhóm nhỏ trong cột thông tin. */
const NHOM = "text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase";

function Dem({ v, max }: { v: string; max: number }) {
  return <span className={`float-right font-normal tabular-nums ${v.length > max ? "text-loi" : "text-ink-3"}`}>{v.length}/{max}</span>;
}

/** Một dòng "nhãn: giá trị" trong cột thiết lập. */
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
 * Soạn, sửa một bài viết: trái là phần soạn (tiêu đề, mô tả, nội dung), phải là thiết lập (chuyên mục, ảnh, video...).
 * Nút Lưu nháp, Xuất bản ở đầu trang; việc ít dùng (xem, ẩn, xoá) trong nút ba chấm. Mobile: phần soạn trước, thiết lập sau.
 * Nội dung: mỗi đoạn cách nhau một dòng trống (web hiện từng đoạn).
 */
export function SuaBai({
  slugCu,
  dau,
  trangThai,
  ngayDang,
  suaLuc,
  nen,
  dsAnh,
  urlWeb,
}: {
  slugCu: string | null;
  dau: BaiGui;
  trangThai: TrangThaiBai;
  ngayDang: string;
  suaLuc: string;
  /** Mốc lần sửa cuối (mocSua). */
  nen: string;
  dsAnh: AnhChon[];
  urlWeb: string;
}) {
  const r = useRouter();
  const [b, datB] = useState(dau);
  const [tuSlug, datTuSlug] = useState(!slugCu);
  const [dang, batDau] = useTransition();
  const [hoi, datHoi] = useState<"an" | "xoa" | "dang" | null>(null);
  const daXoa = trangThai === "da-xoa";
  const doi = JSON.stringify(b) !== JSON.stringify(dau);
  const dat = <K extends keyof BaiGui>(k: K, v: BaiGui[K]) => datB((x) => ({ ...x, [k]: v, ...(k === "tieuDe" && tuSlug ? { slug: taoSlug(String(v)) } : {}) }));

  // Kiểm ngay khi gõ, cùng luật với backend. Bài mới còn trống thì chưa báo "cần tiêu đề" cho tới khi bấm lưu.
  const [daBam, datDaBam] = useState(false);
  const loi = loiTheoO(chuBaiSchema, b);
  const [trung, datTrung] = useState<{ slug: string; bai: string } | null>(null);
  const slugDung = !loi.slug && !daXoa && b.slug.trim() !== dau.slug ? b.slug.trim() : "";
  useEffect(() => {
    if (!slugDung) return;
    let con = true;
    const hen = window.setTimeout(async () => {
      const kq = await goiAnToan(() => kiemDuongDan(slugDung, slugCu));
      // Hỏi không được thì thôi: lúc lưu backend vẫn kiểm lại.
      if (con && kq.ok) datTrung(kq.trung === null ? null : { slug: slugDung, bai: kq.trung });
    }, 400);
    return () => {
      con = false;
      window.clearTimeout(hen);
    };
  }, [slugDung, slugCu]);
  if (trung && trung.slug === slugDung) loi.slug = `Đường dẫn này đã có bài “${trung.bai}” dùng.`;
  const trongMoi = !b.tieuDe.trim() && !dau.tieuDe && !daBam;
  if (trongMoi) {
    delete loi.tieuDe;
    if (!b.slug) delete loi.slug;
  }
  const soLoi = Object.keys(loi).length;

  const { tranh, hop } = useTranhDe();
  /** Trước khi lưu: còn ô sai thì đưa tới ô đó. */
  const duocLuu = () => {
    datDaBam(true);
    if (!soLoi && b.tieuDe.trim()) return true;
    window.setTimeout(toiOSai, 50);
    return false;
  };
  const bamDang = () => {
    if (!duocLuu()) return;
    if (timChuNhap(b).length) datHoi("dang");
    else luu(true);
  };
  const luu = (dangBai: boolean) =>
    batDau(async () => {
      const kq = await tranh(async (luuDe) => {
        const x = await luuBai(slugCu, b, dangBai, luuDe ? undefined : nen);
        if (!x.ok) return x;
        if (x.id !== slugCu) r.replace(`/bai-viet/${x.id}`);
        else r.refresh();
        return { ok: true, thongBao: x.thongBao };
      });
      if (!kq.ok) baoNoi(kq.loi, true);
      else if (kq.thongBao) baoNoi(kq.thongBao);
    });
  const khoiPhuc = () =>
    batDau(async () => {
      if (!slugCu) return;
      const kq = await goiAnToan(() => doiTrangThaiBai([slugCu], "khoi-phuc"));
      if (!kq.ok) return baoNoi(kq.loi, true);
      baoNoi(kq.thongBao ?? "Đã khôi phục.");
      r.refresh();
    });
  const viecKhac: MucThaoTac[] = [
    ...(trangThai === "da-dang"
      ? [{ ten: "Xem trên website", icon: "mo-ngoai", ngoai: `${urlWeb}/tin-tuc/${dau.slug}` } satisfies MucThaoTac, { ten: "Ẩn khỏi website", icon: "eyeOff", lam: () => datHoi("an") } satisfies MucThaoTac]
      : []),
    { ten: "Xoá bài", icon: "trash", nguy: true, lam: () => datHoi("xoa") },
  ];

  const soDoan = b.noiDung.split(/\n\s*\n/).filter((d) => d.trim()).length;
  const tieuDeSeo = b.tieuDe || "Tiêu đề bài viết";
  return (
    <div className="space-y-4">
      <CanhBaoRoi khi={doi && !daXoa && !dang} />
      {hop}
      {daXoa ? (
        <VaoDauTrang>
          <button type="button" className={NUT_CHINH} disabled={dang} onClick={khoiPhuc}>
            <BieuTuong ten="hoan-tac" />
            Khôi phục
          </button>
        </VaoDauTrang>
      ) : (
        <ThanhLuu
          webNgay={trangThai === "da-dang"}
          tt={doi ? "chua-luu" : trangThai === "da-dang" ? "da-xuat-ban" : trangThai === "nhap" && slugCu ? "nhap" : null}
          dang={dang}
          soLoi={soLoi}
          toiLoi={toiOSai}
          luuNhap={trangThai === "da-dang" ? undefined : { lam: () => (duocLuu() ? luu(false) : undefined), tat: !doi }}
          xuatBan={{ lam: bamDang, tat: trangThai === "da-dang" && !doi }}
        >
          {slugCu ? <MenuThaoTac nhan="Việc khác với bài này" muc={viecKhac} /> : null}
        </ThanhLuu>
      )}

      {daXoa ? <p className="rounded-lg border border-loi/30 bg-loi-nhat px-4 py-2.5 text-sm text-loi">Bài này đã bị xoá và gỡ khỏi website. Chỉ xem được; khôi phục để sửa (bài về Bản nháp).</p> : null}
      {trangThai === "an" ? <p className="rounded-lg border border-line bg-soft px-4 py-2.5 text-sm text-ink-2">Bài đang ẩn khỏi website. Bấm “Xuất bản” để hiện lại.</p> : null}
      {hoi === "dang" ? (
        <HopXacNhan
          tieuDe="Xuất bản bài còn chữ nháp?"
          nut="Vẫn xuất bản"
          lam={async () => ({ ok: true })}
          dong={() => datHoi(null)}
          sau={() => luu(true)}
        >
          <CanhBaoChuNhap giaTri={b} />
        </HopXacNhan>
      ) : null}
      {(hoi === "an" || hoi === "xoa") && slugCu ? (
        <HopXacNhan tieuDe={hoi === "an" ? "Ẩn bài khỏi website?" : "Xoá bài này?"} nut={hoi === "an" ? "Ẩn bài" : "Xoá bài"} nguy={hoi === "xoa"} lam={() => doiTrangThaiBai([slugCu], hoi)} dong={() => datHoi(null)} sau={() => r.refresh()}>
          <p>{hoi === "an" ? "Bài gỡ khỏi website ngay và bỏ ghim Nổi bật. Nội dung giữ nguyên, xuất bản lại được." : "Bài gỡ khỏi website và chuyển sang mục Đã xoá. Vẫn khôi phục được."}</p>
          {doi ? <p className="text-warn">Phần vừa sửa chưa lưu sẽ mất. Muốn giữ thì lưu trước.</p> : null}
        </HopXacNhan>
      ) : null}

      {/* Khoá trong lúc lưu: lưu xong form dựng lại theo bản mới, chữ gõ xen vào sẽ mất. */}
      <fieldset disabled={daXoa || dang} className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Trái: phần soạn */}
        <div className="min-w-0 space-y-4">
          <section className={`${THE} space-y-4 p-5`}>
            <div>
              <label htmlFor="b-td" className={NHAN_O}>
                Tiêu đề bài viết <span className="text-loi">*</span>
                <Dem v={b.tieuDe} max={TIEU_DE_TOI_DA} />
              </label>
              <input id="b-td" aria-invalid={!!loi.tieuDe} aria-describedby="b-td-loi" className={`${O_NHAP} text-base font-semibold ${loi.tieuDe ? "!border-loi" : ""}`} value={b.tieuDe} onChange={(e) => dat("tieuDe", e.target.value)} placeholder="Nhập tiêu đề" />
              <LoiO id="b-td-loi" chu={loi.tieuDe} />
              {b.tieuDe.trim().length === TIEU_DE_TOI_DA ? <p role="status" className="mt-1 text-xs text-warn">Đã chạm giới hạn {TIEU_DE_TOI_DA} ký tự.</p> : null}
              {loi.tieuDe ? null : <NhacDai la="tieu-de" chu={b.tieuDe} />}
            </div>
            <div>
              <label htmlFor="b-slug" className={NHAN_O}>
                Đường dẫn
              </label>
              <div className={`flex items-center overflow-hidden rounded-lg border bg-the ${loi.slug ? "border-loi" : "border-line"} focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30`}>
                <span className="border-r border-line bg-soft px-3 py-2 text-sm text-ink-2">/tin-tuc/</span>
                <input
                  id="b-slug"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm text-ink focus:outline-none"
                  aria-invalid={!!loi.slug}
                  aria-describedby="b-slug-loi"
                  value={b.slug}
                  onChange={(e) => {
                    datTuSlug(false);
                    dat("slug", e.target.value);
                  }}
                  onBlur={() => {
                    // Xoá trống ô này là muốn sinh lại từ tiêu đề.
                    if (b.slug.trim()) return;
                    datTuSlug(!slugCu);
                    dat("slug", taoSlug(b.tieuDe));
                  }}
                />
              </div>
              <LoiO id="b-slug-loi" chu={loi.slug} />
              {slugCu && trangThai === "da-dang" && b.slug !== dau.slug ? <p className="mt-1 text-xs text-warn">Đổi đường dẫn bài đang đăng thì link cũ (đã chia sẻ, Google) sẽ hỏng.</p> : null}
            </div>
            <div>
              <label htmlFor="b-tt" className={NHAN_O}>
                Mô tả ngắn
                <Dem v={b.tomTat} max={TOM_TAT_TOI_DA} />
              </label>
              <textarea id="b-tt" rows={3} aria-invalid={!!loi.tomTat} aria-describedby="b-tt-loi" className={`${O_NHAP} ${loi.tomTat ? "!border-loi" : ""}`} value={b.tomTat} onChange={(e) => dat("tomTat", e.target.value)} placeholder="Hiện ở danh sách tin và trên Google" />
              <LoiO id="b-tt-loi" chu={loi.tomTat} />
              {loi.tomTat ? null : <NhacDai la="mo-ta" chu={b.tomTat} />}
            </div>
            <div>
              <p className={`${NHOM} mb-1.5`}>Xem trước trên Google</p>
              <XemGoogle diaChi={`${urlWeb.replace(/^https?:\/\//, "")} › tin-tuc › ${loi.slug ? taoSlug(b.slug) || "(đường dẫn chưa hợp lệ)" : b.slug.trim() || "..."}`} tieuDe={`${tieuDeSeo} | Kiosk AI`} moTa={b.tomTat} />
            </div>
          </section>
          <section className={`${THE} space-y-2 p-5`}>
            <label htmlFor="b-nd" className="flex items-center justify-between font-semibold text-ink">
              Nội dung
              <span className="text-xs font-normal text-ink-3">{soDoan} đoạn · cách đoạn bằng một dòng trống</span>
            </label>
            <textarea id="b-nd" rows={18} className={`${O_NHAP} leading-relaxed`} value={b.noiDung} onChange={(e) => dat("noiDung", e.target.value)} />
            <p className="text-xs text-ink-3">Web hiện mỗi đoạn thành một khối chữ. Chưa hỗ trợ tiêu đề mục, danh sách, ảnh giữa bài.</p>
          </section>
        </div>

        {/* Phải: thiết lập */}
        <aside className={`${THE} overflow-hidden`}>
          <h2 className="flex items-center gap-2 border-b border-line px-4 py-3 font-semibold text-ink">
            <span className="text-brand-chu">
              <BieuTuong ten="cai" />
            </span>
            Thiết lập
          </h2>
          <div className="space-y-4 px-4 py-4">
            <dl className="space-y-1.5">
              <Dong nhan="Trạng thái">
                <NhanTrangThai nhan={TT_BAI[trangThai]} />
              </Dong>
              <Dong nhan="Ngày đăng">{ngayDang ? <span className="tabular-nums">{ngayDang}</span> : <span className="font-normal text-ink-3">Chưa đăng</span>}</Dong>
              {suaLuc ? (
                <Dong nhan="Sửa lần cuối">
                  <span className="tabular-nums">{suaLuc}</span>
                </Dong>
              ) : null}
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
              <Bat ten="Ẩn khỏi Google" phu="Vẫn xem được trên web" bat={b.khongIndex} doi={(v) => dat("khongIndex", v)} />
            </div>
            <div className="space-y-2 border-t border-line-nhat pt-4">
              <p className={NHOM}>Ảnh đại diện</p>
              <ChonAnh ds={dsAnh} giaTri={b.anh} doi={(duong, alt) => datB((x) => ({ ...x, anh: duong, moTaAnh: duong ? x.moTaAnh || alt : "" }))} />
              {b.anh ? (
                <div>
                  <label htmlFor="b-alt" className={NHAN_O}>
                    Mô tả ảnh <span className="text-loi">*</span>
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
                        <option key={k} value={k}>
                          {TEN_BIEU_TUONG[k]}
                        </option>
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
        </aside>
      </fieldset>
    </div>
  );
}
