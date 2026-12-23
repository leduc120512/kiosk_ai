"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CONG_CU_NHO, NUT_NHO } from "@/components/common/ui";
import { XemGoogle } from "@/components/common/XemGoogle";
import { BanXemTruoc, type ChoChu } from "@/features/content/ban-xem-truoc";
import { chuDangGo, theoDoiChu, theoDoiO, useChuDangGo } from "@/features/content/kho-sua";
import { DUOI_TIEU_DE } from "@/features/content/kiem-seo";

/** Ô chữ kèm chữ của bản nháp (chưa gõ gì thì khung hiện chữ này). */
export interface ChoXem extends ChoChu {
  nhap: string;
}

export interface PhanXem {
  id: string;
  ten: string;
  /** Link mở web đúng phần; null khi phần chỉ hiện lúc bấm mở, lúc có lỗi. */
  xem: string | null;
}

interface Props {
  /** Địa chỉ đầy đủ của trang trên web. */
  url: string;
  cho: ChoXem[];
  neo: Record<string, string | null>;
  phan: PhanXem;
  /** Ô tiêu đề, mô tả trên Google của trang. */
  seo: { tieuDe?: ChoXem; moTa?: ChoXem };
  /** Số mục của danh sách lặp vừa đổi: khung chưa thêm bớt được khối. */
  doiSoMuc: boolean;
  /** Bấm vào một chữ trong khung. */
  chon: (id: string) => void;
  dong: () => void;
}

type Man = "may-tinh" | "dien-thoai";
/** Bề ngang trang web khi xem: máy tính thu nhỏ cho vừa khung, điện thoại gần như đúng cỡ. */
const NGANG: Record<Man, number> = { "may-tinh": 900, "dien-thoai": 390 };
const KHOA_MAN = "kiosk-xem-truoc-man";
/** Quá chừng này chưa mở được trang thì báo. */
const CHO_TOI_DA = 25_000;

/** "song": thay được chữ ngay trong khung. "chi-xem": web ở địa chỉ khác nên chỉ xem được bản đang chạy. */
type TinhTrang = "dang-tai" | "song" | "chi-xem" | "loi";

/** Đợi React của web nhận xong trang rồi mới thay chữ, không thì web tưởng chữ sai và vẽ lại từ đầu. */
async function doiWebSanSang(doc: Document, bo: AbortSignal) {
  const moc = [doc.getElementById("noi-dung"), doc.querySelector("footer"), [...doc.querySelectorAll("[data-aos]")].at(-1)].filter((x) => !!x);
  for (let i = 0; i < 40 && !bo.aborted; i++) {
    const xong = moc.every((el) => Object.keys(el).some((k) => k.startsWith("__react")));
    await new Promise((tiep) => setTimeout(tiep, 75));
    if (xong) return;
  }
}

function SoiGoogle({ url, seo }: Pick<Props, "url" | "seo">) {
  const tieuDe = useChuDangGo(seo.tieuDe?.id ?? "", seo.tieuDe?.nhap ?? "");
  const moTa = useChuDangGo(seo.moTa?.id ?? "", seo.moTa?.nhap ?? "");
  const u = new URL(url);
  return (
    <div className="absolute inset-0 z-1 overflow-y-auto bg-the p-5">
      <p className="mb-2 text-xs font-medium text-ink-2">Trang này trên Google</p>
      <XemGoogle diaChi={[u.host, ...u.pathname.split("/").filter(Boolean)].join(" › ")} tieuDe={`${tieuDe}${DUOI_TIEU_DE}`} moTa={moTa} />
      <p className="mt-3 text-xs leading-relaxed text-ink-3">Google có thể tự cắt ngắn hoặc chọn câu khác. Nhãn xanh ở ô bên trái là độ dài vừa đẹp.</p>
    </div>
  );
}

/**
 * Khung xem trước bên phải bảng chữ: mở trang web thật, cuộn tới phần đang mở, gõ tới đâu chữ trong khung đổi tới đó.
 * Điện thoại: khung phủ cả màn, bấm Đóng để quay lại.
 */
export function KhungXemTruoc({ url, cho, neo, phan, seo, doiSoMuc, chon, dong }: Props) {
  const khung = useRef<HTMLIFrameElement>(null);
  const san = useRef<HTMLDivElement>(null);
  const ban = useRef<BanXemTruoc | null>(null);
  const [man, datMan] = useState<Man>(() => (window.innerWidth < 640 || localStorage.getItem(KHOA_MAN) === "dien-thoai" ? "dien-thoai" : "may-tinh"));
  const [co, datCo] = useState({ rong: 0, cao: 0 });
  const [tt, datTt] = useState<TinhTrang>("dang-tai");
  const [lan, datLan] = useState(0);
  /** Trang quản trị mở qua địa chỉ của web thì lấy trang cùng địa chỉ để thay chữ được; không được thì mở địa chỉ web. */
  const [cungGoc, datCungGoc] = useState(true);
  const [khongThay, datKhongThay] = useState(false);

  const moi = useRef({ cho, neo, phan, chon, nhap: new Map<string, string>() });
  useLayoutEffect(() => {
    moi.current = { cho, neo, phan, chon, nhap: new Map(cho.map((c) => [c.id, c.nhap])) };
  });

  const u = new URL(url);
  const src = cungGoc ? `${u.pathname}${u.search}` : (phan.xem ?? url);

  useEffect(() => {
    const el = san.current;
    if (!el) return;
    const ro = new ResizeObserver(() => datCo({ rong: el.clientWidth, cao: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toiPhan = useCallback(() => {
    datKhongThay(false);
    // Phần không có sẵn trên trang thì đứng yên, câu nhắc đã nói cách xem.
    ban.current?.theo(moi.current.phan.id, moi.current.phan.xem !== null);
  }, []);

  // Mở khung: chờ trang tải xong, trang đúng là web thì gắn bộ máy thay chữ.
  const bo = useRef<AbortController | null>(null);
  const taiXong = async () => {
    bo.current?.abort();
    const dk = (bo.current = new AbortController());
    let doc: Document | null = null;
    try {
      doc = khung.current?.contentDocument ?? null;
    } catch {
      doc = null;
    }
    const win = khung.current?.contentWindow;
    if (!doc?.getElementById("noi-dung") || !win) {
      if (cungGoc && u.origin !== window.location.origin) datCungGoc(false);
      else datTt(doc ? "loi" : "chi-xem");
      return;
    }
    await doiWebSanSang(doc, dk.signal);
    if (dk.signal.aborted) return;
    ban.current?.huy();
    ban.current = new BanXemTruoc(
      doc,
      win,
      moi.current.cho,
      moi.current.neo,
      (id) => chuDangGo(id, moi.current.nhap.get(id) ?? ""),
      // Đang sửa phần ẩn thì nút trong khung chỉ để mở phần đó ra xem, không nhảy sang ô chữ của nút.
      (id, nut) => (nut && !moi.current.phan.xem ? undefined : moi.current.chon(id)),
    );
    datTt("song");
    toiPhan();
    // Ảnh tải sau đẩy trang xuống: tới lại một lần, trừ khi người dùng đã vào một ô.
    window.setTimeout(() => !dk.signal.aborted && !document.activeElement?.hasAttribute("data-o-chu") && toiPhan(), 700);
  };
  useEffect(
    () => () => {
      bo.current?.abort();
      ban.current?.huy();
      ban.current = null;
    },
    [],
  );
  useEffect(() => {
    if (tt !== "dang-tai") return;
    const t = window.setTimeout(() => datTt("loi"), CHO_TOI_DA);
    return () => window.clearTimeout(t);
  }, [tt, lan, src]);

  // Chữ đang gõ: gộp mọi lần báo trong một khung hình.
  useEffect(() => {
    let hen = 0;
    const thoi = theoDoiChu(() => {
      hen ||= requestAnimationFrame(() => {
        hen = 0;
        ban.current?.capNhat();
      });
    });
    const thoiO = theoDoiO((id) => {
      if (ban.current) datKhongThay(!ban.current.toiO(id));
    });
    return () => {
      cancelAnimationFrame(hen);
      thoi();
      thoiO();
    };
  }, []);

  // Bản nháp đổi (vừa lưu, hoàn tác) thì chỉ thay chữ; chữ đang chạy đổi (vừa xuất bản) thì tìm lại từ đầu.
  const dangChay = JSON.stringify(cho.map((c) => c.cu));
  const chayTruoc = useRef(dangChay);
  useEffect(() => {
    if (chayTruoc.current !== dangChay) {
      chayTruoc.current = dangChay;
      ban.current?.datCho(moi.current.cho);
    } else ban.current?.capNhat();
  }, [cho, dangChay]);

  useEffect(toiPhan, [phan.id, toiPhan]);

  const taiLai = () => {
    ban.current?.huy();
    ban.current = null;
    datTt("dang-tai");
    datLan((n) => n + 1);
  };
  const doiMan = (m: Man) => {
    datMan(m);
    localStorage.setItem(KHOA_MAN, m);
  };
  // Đổi cỡ màn thì trang trong khung dàn lại: tới lại phần đang mở.
  useEffect(() => {
    const t = window.setTimeout(toiPhan, 250);
    return () => window.clearTimeout(t);
  }, [man, toiPhan]);

  const tiLe = co.rong ? Math.min(1, co.rong / NGANG[man]) : 1;
  const laSeo = phan.id === "seo";
  const nhac = laSeo
    ? null
    : tt === "chi-xem"
      ? `Đang là bản chạy trên web. Mở quản trị bằng ${u.host}/quan-tri thì chữ đang sửa hiện ngay ở đây.`
      : !phan.xem
        ? "Phần này chỉ hiện khi khách bấm mở. Bấm nút ngay trong khung (Liên hệ tư vấn, trợ lý, video...) để mở ra xem."
        : khongThay
          ? "Chữ này không hiện sẵn: chỉ hiện khi bấm mở, khi có lỗi, hoặc để đọc cho người khiếm thị."
          : doiSoMuc
            ? "Chữ đã đổi theo. Số mục thêm, bớt thì xuất bản xong mới thấy."
            : "Khách chưa thấy bản này cho tới khi xuất bản. Bấm vào chữ để sửa.";

  return (
    <section aria-label={`Xem trước ${phan.ten}`} className="flex h-full min-h-0 flex-col bg-the">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
          Xem trước <span className="font-normal text-ink-3 lg:hidden">· {phan.ten}</span>
        </p>
        <div role="group" aria-label="Cỡ màn xem trước" className="hidden rounded-lg bg-soft p-0.5 sm:flex">
          {(["may-tinh", "dien-thoai"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={man === m} onClick={() => doiMan(m)} className={`h-7 rounded-md px-2.5 text-xs font-medium transition ${man === m ? "bg-the text-ink shadow-sm" : "text-ink-3 hover:text-ink"}`}>
              {m === "may-tinh" ? "Máy tính" : "Điện thoại"}
            </button>
          ))}
        </div>
        <button type="button" className={NUT_NHO} onClick={taiLai} aria-label="Tải lại khung xem trước" title="Tải lại">
          <BieuTuong ten="lam-moi" className="h-4 w-4" />
        </button>
        <a href={phan.xem ?? url} target="_blank" rel="noopener" className={NUT_NHO} aria-label={`Mở phần ${phan.ten} trên web`} title="Mở trên web (bản đang chạy)">
          <BieuTuong ten="mo-ngoai" className="h-4 w-4" />
        </a>
        <button type="button" className={NUT_NHO} onClick={dong} aria-label="Đóng xem trước" title="Đóng xem trước">
          <BieuTuong ten="x" className="h-4 w-4" />
        </button>
      </div>
      {nhac ? (
        <p role="status" className={`border-b border-line px-4 py-1.5 text-xs leading-relaxed ${khongThay || tt === "chi-xem" ? "bg-warn-nhat text-warn" : "text-ink-3"}`}>
          {nhac}
        </p>
      ) : null}
      <div ref={san} className="relative min-h-0 flex-1 overflow-hidden bg-soft">
        {co.cao ? (
          <iframe
            key={lan}
            ref={khung}
            src={src}
            title={`Trang web, phần ${phan.ten}`}
            tabIndex={-1}
            onLoad={() => void taiXong()}
            className={`absolute top-0 left-1/2 origin-top border-0 bg-the transition-opacity ${tt === "dang-tai" || tt === "loi" ? "opacity-0" : ""}`}
            style={{ width: NGANG[man], height: co.cao / tiLe, transform: `translateX(-50%) scale(${tiLe})` }}
          />
        ) : null}
        {tt === "dang-tai" && !laSeo ? (
          <div role="status" className="absolute inset-0 grid place-items-center">
            <p className="animate-pulse text-sm text-ink-3">Đang mở trang...</p>
          </div>
        ) : null}
        {tt === "loi" && !laSeo ? (
          <div role="alert" className="absolute inset-0 grid place-items-center p-6 text-center">
            <div className="space-y-3">
              <p className="text-sm text-ink-2">Chưa mở được trang web. Vẫn sửa và lưu chữ bình thường.</p>
              <button type="button" className={NUT_CONG_CU_NHO} onClick={taiLai}>
                Thử lại
              </button>
            </div>
          </div>
        ) : null}
        {laSeo ? <SoiGoogle url={url} seo={seo} /> : null}
      </div>
    </section>
  );
}
