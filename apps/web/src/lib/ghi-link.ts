import type { MouseEvent } from "react";

/**
 * Ghi các ô lọc lên link mà không tải lại trang, bỏ ô trống. Gửi link hoặc bấm Quay lại là mở đúng kết quả.
 * Trang 1 là mặc định nên không ghi.
 */
export function ghiLink(duongDan: string, oLoc: Record<string, string>, trang = 1) {
  const tham = new URLSearchParams(Object.entries(oLoc).filter(([, v]) => v.trim()));
  if (trang > 1) tham.set("trang", String(trang));
  history.replaceState(history.state, "", tham.size > 0 ? `${duongDan}?${tham}` : duongDan);
}

/** Số trang đọc từ link. Không phải số nguyên dương thì về trang 1. */
export const docTrang = (v: string | null | undefined): number => (v && /^[1-9]\d{0,3}$/.test(v) ? Number(v) : 1);

const DOI_LINK_LOC = "doi-link-loc";

/**
 * Đang ở trang có ô lọc mà bấm link tới chính trang đó với ô lọc khác (menu header): Next giữ nguyên trang nên danh sách không lọc lại.
 * Gắn vào onClick của link: trường hợp đó thì tự đổi link rồi báo cho trang đọc lại (`ngheLinkLoc`), còn lại để Next chuyển trang như thường.
 */
export function khiBamLinkLoc(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const toi = new URL(href, location.href);
  if (toi.pathname !== location.pathname || toi.hash || (!toi.search && !location.search)) return;
  e.preventDefault();
  if (toi.search !== location.search) history.pushState(null, "", href);
  dispatchEvent(new Event(DOI_LINK_LOC));
}

/**
 * Trang có ô lọc gọi trong useEffect: `doc` chạy khi ô lọc trên link đổi từ bên ngoài (bấm ở menu header, hoặc Quay lại).
 * `tuMenu`: true là vừa bấm link, trang nên cuộn tới danh sách; Quay lại thì trình duyệt tự trả về chỗ cũ.
 */
export function ngheLinkLoc(duongDan: string, doc: (tuMenu: boolean) => void): () => void {
  const bam = () => doc(true);
  const quayLai = () => location.pathname === duongDan && doc(false);
  addEventListener(DOI_LINK_LOC, bam);
  addEventListener("popstate", quayLai);
  return () => {
    removeEventListener(DOI_LINK_LOC, bam);
    removeEventListener("popstate", quayLai);
  };
}
