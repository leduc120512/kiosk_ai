/*
 * Bộ máy của khung xem trước: tìm từng ô chữ trên trang web thật (mở trong khung, cùng địa chỉ với quản trị) rồi thay bằng chữ
 * đang sửa. Chỉ đổi trong trình duyệt của người sửa: web khách, máy chủ web không biết gì về bản nháp nên không thể lộ ra ngoài.
 *
 * Tìm theo chữ ĐANG CHẠY trên web (`cu`):
 * - chữ thường: nút chữ có đúng câu đó, đổi thẳng nội dung;
 * - chữ có **tô màu**, {…} số liệu tự điền, xuống dòng: phần tử có cả câu khớp mẫu, ẩn nó đi và đặt cạnh một bản sao mang chữ mới
 *   (không sửa ruột vì React của web đang giữ các nút đó);
 * - chữ trong thuộc tính (chữ mờ của ô nhập, mô tả ảnh, nhãn nút hình).
 * Lần nào dựng lại chỉ mục cũng trả trang về nguyên bản trước rồi mới thay lại.
 */
export interface ChoChu {
  id: string;
  /** Mã phần chứa ô. */
  phan: string;
  /** Chữ đang chạy trên web. */
  cu: string;
  /** Ô của danh sách lặp: câu ngắn hay trùng nên chỉ tìm trong phần của nó. */
  rieng?: boolean;
}

type Noi = { kieu: "chu"; nut: Text; el: Element } | { kieu: "mau"; el: Element; mau: RegExp } | { kieu: "thuoc"; el: Element; ten: string };

const DAU_O = "data-kiosk-o";
const DAU_SUA = "data-kiosk-sua";
const THUOC_TINH = ["placeholder", "alt", "aria-label", "title"];
const BO_QUA = "script,style,noscript,template";
/** Phần tử dài hơn thế này là cả khối, không phải một câu. */
const DAI_NHAT = 700;

const CSS = `
[${DAU_O}]{cursor:pointer}
[${DAU_O}]:hover{outline:.0625rem dashed var(--color-brand);outline-offset:.1875rem}
[${DAU_SUA}],[${DAU_SUA}]:hover{outline:.125rem solid var(--color-brand);outline-offset:.25rem;border-radius:.25rem}
`;

const gon = (s: string) => s.replace(/\s+/g, " ").trim();
const boDau = (s: string) => gon(s.replaceAll("**", ""));
const laMau = (s: string) => /\*\*|\{…\}|\n/.test(s);
const thoat = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Mẫu tìm cả câu: chỗ {…} khớp gì cũng được, khoảng trắng có hay không đều được (xuống dòng trên web không để lại khoảng trắng). */
const mauTim = (cu: string) => new RegExp(`^${boDau(cu).split("{…}").map((p) => thoat(p).replaceAll(" ", "\\s*")).join("(.*?)")}$`);

const thayDuoc = (el: Element) => el.getClientRects().length > 0;

export class BanXemTruoc {
  private noi = new Map<string, Noi[]>();
  private theoPhanTu = new Map<Element, string[]>();
  private goc = new Map<string, Element>();
  private hoan = new Map<string, () => void>();
  private banSao = new Map<Element, Element>();
  private dangO: string | null = null;
  private theoDoi: MutationObserver;
  private hen = 0;
  private bo = new AbortController();

  constructor(
    private doc: Document,
    private win: Window,
    private cho: ChoChu[],
    /** Mã neo của phần có sẵn trong code web; "" là đầu trang, null là chưa biết. */
    private neo: Record<string, string | null>,
    /** Chữ đang sửa của một ô. */
    private moi: (id: string) => string,
    /** Bấm vào một chữ. `nut`: chữ đó nằm trên nút, link: web cũng vừa chạy việc của nút (mở hộp, đổi tab). */
    private chon: (id: string, nut: boolean) => void,
  ) {
    const css = doc.createElement("style");
    css.textContent = CSS;
    doc.head.append(css);
    // Khối "cuộn tới mới hiện" của web: hiện luôn, nhảy tới đâu thấy ngay tới đó.
    doc.querySelectorAll("[data-aos]").forEach((el) => el.setAttribute("data-aos-hien", ""));
    doc.addEventListener("click", this.bam, { capture: true, signal: this.bo.signal });
    // Khung xem trước không bao giờ gửi form thật.
    doc.addEventListener("submit", (e) => (e.preventDefault(), e.stopImmediatePropagation()), { capture: true, signal: this.bo.signal });
    this.theoDoi = new MutationObserver((ds) => {
      if (this.hen || !ds.some((m) => [...m.addedNodes].some((n) => n.textContent?.trim()))) return;
      this.hen = win.setTimeout(() => {
        this.hen = 0;
        this.dung();
      }, 600);
    });
    this.dung();
    this.theoDoi.observe(doc.body, { childList: true, subtree: true });
  }

  huy() {
    this.bo.abort();
    this.theoDoi.disconnect();
    this.win.clearTimeout(this.hen);
  }

  /** Vừa xuất bản: chữ mới thành chữ đang chạy. Đặt hẳn chữ đó vào khung (khỏi tải lại trang) rồi tìm lại từ đầu. */
  datCho(cho: ChoChu[]) {
    const cuMoi = new Map(cho.map((c) => [c.id, c.cu]));
    for (const c of this.cho) {
      const cu = cuMoi.get(c.id);
      if (cu === undefined || cu === c.cu) continue;
      this.thay(c, cu);
      this.hoan.delete(c.id);
      for (const x of this.noi.get(c.id) ?? []) this.banSao.delete(x.el);
    }
    this.trangNguyen();
    this.cho = cho;
    this.dung();
  }

  /** Thay chữ của mọi ô theo chữ đang sửa. */
  capNhat() {
    for (const c of this.cho) this.thay(c);
    this.danhDau();
    this.theoDoi.takeRecords();
  }

  /** Cuộn tới và tô khung chỗ của một ô. false khi chữ đó không hiện sẵn trên trang. */
  toiO(id: string): boolean {
    this.dangO = id;
    const el = this.danhDau();
    if (el) this.cuon(el, 0.3);
    return el !== null;
  }

  /** Tới phần này. Con trỏ đang ở một ô của chính phần đó thì tới lại ô ấy, không thì tới đầu phần (`coSan`: phần có sẵn trên trang). */
  theo(phan: string, coSan: boolean) {
    if (this.dangO && this.cho.some((c) => c.id === this.dangO && c.phan === phan)) this.toiO(this.dangO);
    else if (coSan) this.toiPhan(phan);
  }

  /** Cuộn tới đầu một phần. false khi phần không có trên trang. */
  toiPhan(phan: string): boolean {
    this.dangO = null;
    this.danhDau();
    if (this.neo[phan] === "") {
      this.win.scrollTo({ top: 0, behavior: "instant" });
      return true;
    }
    const goc = this.goc.get(phan);
    if (!goc) return false;
    const { height } = goc.getBoundingClientRect();
    // Khối quá dài (nhiều phần chung một khối) thì tới thẳng câu đầu tiên của phần.
    const dau = height > this.win.innerHeight * 3 ? this.cauDau(phan, goc) : null;
    this.cuon(dau ?? goc, dau ? 0.2 : 0);
    return true;
  }

  /* ---------- Tìm chỗ ---------- */

  private dung() {
    this.trangNguyen();
    this.lapChiMuc();
    this.capNhat();
  }

  private lapChiMuc() {
    const { doc } = this;
    this.noi.clear();
    for (const el of this.theoPhanTu.keys()) el.removeAttribute(DAU_O);
    this.theoPhanTu.clear();

    const chu = new Map<string, Text[]>();
    const di = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    for (let n = di.nextNode() as Text | null; n; n = di.nextNode() as Text | null) {
      const k = gon(n.data);
      if (!k || !n.parentElement || n.parentElement.closest(BO_QUA)) continue;
      const cu = chu.get(k);
      if (cu) cu.push(n);
      else chu.set(k, [n]);
    }
    const thuoc = new Map<string, { el: Element; ten: string }[]>();
    for (const ten of THUOC_TINH)
      for (const el of doc.body.querySelectorAll(`[${ten}]`)) {
        const k = gon(el.getAttribute(ten) ?? "");
        if (k) thuoc.set(k, [...(thuoc.get(k) ?? []), { el, ten }]);
      }
    const cau: { el: Element; chu: string }[] = [];
    for (const el of doc.body.querySelectorAll("*")) {
      const t = el.textContent ?? "";
      if (t && t.length < DAI_NHAT && !el.closest(BO_QUA)) cau.push({ el, chu: gon(t) });
    }

    for (const c of this.cho) {
      if (!c.cu.trim()) continue;
      const k = boDau(c.cu);
      const ds: Noi[] = (chu.get(k) ?? []).flatMap((nut) => (nut.parentElement ? [{ kieu: "chu" as const, nut, el: nut.parentElement }] : []));
      if (!ds.length && laMau(c.cu)) {
        const mau = mauTim(c.cu);
        const trung = cau.filter((x) => mau.test(x.chu)).map((x) => x.el);
        for (const el of trung) if (!trung.some((x) => x !== el && el.contains(x))) ds.push({ kieu: "mau", el, mau });
      }
      for (const x of thuoc.get(k) ?? []) ds.push({ kieu: "thuoc", ...x });
      if (ds.length) this.noi.set(c.id, ds);
    }
    this.timGoc();
    for (const c of this.cho) {
      let ds = this.noi.get(c.id);
      const goc = this.goc.get(c.phan);
      if (ds && c.rieng && goc) {
        ds = ds.filter((x) => goc.contains(x.el));
        this.noi.set(c.id, ds);
      }
      for (const { kieu, el } of ds ?? []) {
        // Nhãn đọc của cả một khối (aria-label): khoanh, bấm vào là trúng mọi thứ bên trong nên bỏ.
        if (kieu === "thuoc" && el.childElementCount && !el.closest("a,button")) continue;
        el.setAttribute(DAU_O, "");
        this.theoPhanTu.set(el, [...(this.theoPhanTu.get(el) ?? []), c.id]);
      }
    }
  }

  /** Khối của từng phần: có mã neo thì theo neo; không thì khối lớn chứa nhiều chữ của phần đó nhất. */
  private timGoc() {
    const { doc } = this;
    this.goc.clear();
    const main = doc.getElementById("noi-dung");
    const khoi = (el: Element) => {
      let x = el;
      while (x.parentElement && x.parentElement !== main && x.parentElement !== doc.body) x = x.parentElement;
      return x;
    };
    const diem = new Map<string, Map<Element, number>>();
    for (const c of this.cho) {
      const ds = new Set((this.noi.get(c.id) ?? []).filter((x) => thayDuoc(x.el)).map((x) => khoi(x.el)));
      const cua = diem.get(c.phan) ?? new Map<Element, number>();
      // Câu có ở nhiều khối thì nói lên ít hơn.
      for (const k of ds) cua.set(k, (cua.get(k) ?? 0) + 1 / ds.size);
      diem.set(c.phan, cua);
    }
    for (const [phan, cua] of diem) {
      const theoNeo = doc.getElementById(this.neo[phan] || "-");
      const nhat = [...cua].sort((a, b) => b[1] - a[1])[0]?.[0];
      const g = theoNeo ?? nhat;
      if (g) this.goc.set(phan, g);
    }
  }

  private cauDau(phan: string, goc: Element): Element | null {
    const ds = this.cho.filter((c) => c.phan === phan).flatMap((c) => (this.noi.get(c.id) ?? []).map((x) => this.banSao.get(x.el) ?? x.el));
    const thay = ds.filter((el) => goc.contains(el) && thayDuoc(el));
    return thay.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0] ?? null;
  }

  /* ---------- Thay chữ ---------- */

  private trangNguyen() {
    for (const f of this.hoan.values()) f();
    this.hoan.clear();
  }

  private thay(c: ChoChu, moi = this.moi(c.id)) {
    this.hoan.get(c.id)?.();
    this.hoan.delete(c.id);
    if (moi === c.cu) return;
    const lui: (() => void)[] = [];
    for (const x of this.noi.get(c.id) ?? []) {
      if (x.kieu === "chu") {
        const { nut } = x;
        const truoc = nut.data;
        const sau = `${/^\s*/.exec(truoc)?.[0] ?? ""}${boDau(moi)}${/\s*$/.exec(truoc)?.[0] ?? ""}`;
        nut.data = sau;
        // Web tự vẽ lại chữ đó thì thôi, không ghi đè bản mới của web.
        lui.push(() => nut.data === sau && (nut.data = truoc));
      } else if (x.kieu === "thuoc") {
        const truoc = x.el.getAttribute(x.ten) ?? "";
        x.el.setAttribute(x.ten, boDau(moi));
        lui.push(() => x.el.setAttribute(x.ten, truoc));
      } else {
        const sao = this.taoBanSao(x.el, x.mau, moi);
        const el = x.el as HTMLElement;
        el.after(sao);
        el.style.setProperty("display", "none", "important");
        this.banSao.set(el, sao);
        this.theoPhanTu.set(sao, this.theoPhanTu.get(el) ?? [c.id]);
        lui.push(() => {
          el.style.removeProperty("display");
          sao.remove();
          this.banSao.delete(el);
          this.theoPhanTu.delete(sao);
        });
      }
    }
    if (lui.length) this.hoan.set(c.id, () => lui.forEach((f) => f()));
  }

  /** Bản sao của phần tử mang chữ mới: giữ lớp, biểu tượng hai đầu, số liệu web đã điền; phần giữa ** ** tô cùng màu như cũ. */
  private taoBanSao(el: Element, mau: RegExp, moi: string): Element {
    const { doc } = this;
    const sao = el.cloneNode(false) as Element;
    sao.removeAttribute("id");
    const dien = mau.exec(gon(el.textContent ?? ""))?.slice(1) ?? [];
    const con = [...el.querySelectorAll("*")];
    const lopTo = con.find((x) => x.tagName === "SPAN" && (x.getAttribute("class") ?? "").includes("text-brand"))?.getAttribute("class") ?? "text-brand";
    const hinh = (ds: ChildNode[]) => {
      const ra: Node[] = [];
      for (const n of ds) {
        if (n.textContent?.trim() || n.nodeName === "BR") break;
        ra.push(n.cloneNode(true));
      }
      return ra;
    };
    let i = 0;
    const giua = moi.split("**").map((doan, k) => {
      const cha: Element | DocumentFragment = k % 2 ? doc.createElement("span") : doc.createDocumentFragment();
      if (k % 2) (cha as Element).setAttribute("class", lopTo);
      for (const p of doan.split(/(\{…\}|\n)/)) {
        if (p === "\n") cha.append(doc.createElement("br"));
        else if (p === "{…}") {
          const v = dien[i++] ?? "…";
          const nguyen = v ? con.find((x) => gon(x.textContent ?? "") === v) : undefined;
          cha.append(nguyen ? nguyen.cloneNode(true) : v);
        } else if (p) cha.append(p);
      }
      return cha;
    });
    sao.append(...hinh([...el.childNodes]), ...giua, ...hinh([...el.childNodes].reverse()).reverse());
    return sao;
  }

  /* ---------- Tô khung, cuộn, bấm ---------- */

  private danhDau(): Element | null {
    this.doc.querySelectorAll(`[${DAU_SUA}]`).forEach((el) => el.removeAttribute(DAU_SUA));
    if (!this.dangO) return null;
    const phan = this.cho.find((c) => c.id === this.dangO)?.phan;
    const goc = phan ? this.goc.get(phan) : undefined;
    const thay = (this.noi.get(this.dangO) ?? []).map((x) => this.banSao.get(x.el) ?? x.el).filter(thayDuoc);
    const el = thay.find((x) => goc?.contains(x)) ?? thay[0] ?? null;
    el?.setAttribute(DAU_SUA, "");
    return el;
  }

  /** Cuộn trong khung để phần tử nằm ở `tiLe` chiều cao. Không dùng scrollIntoView: nó cuộn luôn cả trang quản trị bên ngoài. */
  private cuon(el: Element, tiLe: number) {
    const r = el.getBoundingClientRect();
    const dau = this.doc.querySelector("header")?.getBoundingClientRect().height ?? 0;
    // Tới đầu phần: cuộn xuống thì đầu trang web tự ẩn, cuộn lên thì nó hiện ra che mất.
    const chua = tiLe ? Math.max(dau + 12, this.win.innerHeight * tiLe) : r.top > 0 ? 0 : dau;
    // Đang thấy trọn rồi thì đứng yên, đỡ giật.
    if (tiLe && r.top > dau + 8 && r.bottom < this.win.innerHeight - 40) return;
    this.win.scrollTo({ top: Math.max(0, r.top + this.win.scrollY - chua), behavior: "instant" });
  }

  private bam = (e: MouseEvent) => {
    const dich = e.target as Element | null;
    // Link không được đưa khung đi trang khác; nút (tab, mở câu hỏi) vẫn chạy để xem được chữ bên trong.
    if (dich?.closest?.("a")) {
      e.preventDefault();
      e.stopPropagation();
    }
    for (let el = dich; el; el = el.parentElement) {
      const ds = this.theoPhanTu.get(el);
      if (!ds?.length) continue;
      const trong = ds.find((id) => {
        const c = this.cho.find((x) => x.id === id);
        return c ? this.goc.get(c.phan)?.contains(el) : false;
      });
      this.chon(trong ?? ds[0] ?? "", !!dich?.closest("a,button"));
      return;
    }
  };
}
