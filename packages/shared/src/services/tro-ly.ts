import { chuTroLy } from "../data/tro-ly";
import type { CauHinhSite, DuLieuTrangChu, GiaiPhap, HanhDongTroLy, TraLoiTroLy } from "../types";
import { laySite } from "../utils/chu-chay";
import { dienMau as dien } from "../utils/dinh-dang";
import { boDau } from "../utils/tim-chu";
import type { NguonDuLieu } from "./nguon-du-lieu";

/**
 * Hợp đồng trợ lý hỏi đáp về website. Giao diện CHỈ gọi qua interface này.
 * Hiện tại: bản tĩnh dò từ khoá trên dữ liệu của web. Có API AI thì viết bản mới cùng interface rồi đổi chỗ tạo.
 */
export interface TroLy {
  traLoi(cauHoi: string): Promise<TraLoiTroLy>;
}

/** Một mục kiến thức: câu hỏi chứa cụm nào trong `tuKhoa` thì cộng điểm, điểm cao nhất thắng. */
interface MucKienThuc {
  tuKhoa: string[];
  traLoi: TraLoiTroLy;
}

type ChuTroLy = ReturnType<typeof chuTroLy>;

/** Chữ thường, bỏ dấu, chỉ giữ chữ và số, cách nhau một dấu cách, có dấu cách hai đầu để so cả cụm từ. */
const chuanHoa = (v: string) => ` ${boDau(v).replace(/[^a-z0-9]+/g, " ").trim()} `;

/** Viết thường chữ cái đầu, để ghép một câu của dữ liệu vào giữa câu khác. Từ viết tắt (AI, ERP) thì giữ nguyên. */
const thuongDau = (v: string) => (/^\p{Lu}{2}/u.test(v) ? v : v.charAt(0).toLocaleLowerCase("vi") + v.slice(1));

/** Chỉ hiện số, email thật; cấu hình còn ghi chữ tạm (vd "Điền sau") thì bỏ qua. */
const coSo = (v: string) => /\d/.test(v);
const coEmail = (v: string) => v.includes("@");

/** Câu trả lời khi không khớp mục nào (chữ đang dùng, gọi lúc trả lời). */
export function traLoiChuaHieu(): TraLoiTroLy {
  const { traLoi: MAU, goiY: GOI_Y } = chuTroLy();
  return { ...MAU.chuaHieu, hanhDong: [{ kieu: "lien-he", nhan: MAU.deLaiSo }], goiY: GOI_Y };
}

/**
 * Dựng bảng kiến thức từ dữ liệu của web và chữ của trợ lý đang dùng (`chuTroLy()`, đã qua chữ sửa ở quản trị).
 * Thứ tự trong mảng là thứ tự ưu tiên khi bằng điểm.
 */
function taoKienThuc(dsGiaiPhap: GiaiPhap[], trangChu: DuLieuTrangChu, site: CauHinhSite, chuTl: ChuTroLy): MucKienThuc[] {
  const { traLoi: MAU, tuKhoa: TU_KHOA, goiY: GOI_Y } = chuTl;
  const LIEN_HE: HanhDongTroLy = { kieu: "lien-he", nhan: MAU.deLaiSo };
  const ds: MucKienThuc[] = [];
  const cauHoi = (id: string) => trangChu.cauHoi.find((c) => c.id === id);
  const { lienHe } = site;
  const thoiGian = cauHoi("q5");
  const goi = trangChu.goiDichVu;

  ds.push({ tuKhoa: TU_KHOA.chao, traLoi: { ...MAU.chao, goiY: GOI_Y } });
  ds.push({ tuKhoa: TU_KHOA.camOn, traLoi: { ...MAU.camOn, goiY: GOI_Y.slice(1) } });

  // Muốn gặp người, muốn được gọi lại: trả lời kèm form để lại số ngay trong khung chat.
  ds.push({ tuKhoa: TU_KHOA.deLaiSo, traLoi: { ...MAU.goiLai, moFormSo: true } });

  ds.push({
    tuKhoa: TU_KHOA.lienHe,
    traLoi: {
      doan: MAU.lienHe.doan,
      danhSach: [
        ...(lienHe.diaChi.trim() ? [dien(MAU.lienHe.vanPhong, { diaChi: lienHe.diaChi })] : []),
        ...(coSo(lienHe.hotline) ? [dien(MAU.lienHe.hotline, { hotline: lienHe.hotline })] : []),
        ...(coEmail(lienHe.email) ? [dien(MAU.lienHe.email, { email: lienHe.email })] : []),
        ...lienHe.gioLamViec.map((g) => dien(MAU.lienHe.gioLam, { gio: thuongDau(g) })),
      ],
      ket: MAU.lienHe.ket,
      hanhDong: [LIEN_HE],
    },
  });

  if (goi.length) {
    ds.push({
      tuKhoa: TU_KHOA.bangGia,
      traLoi: {
        doan: [dien(MAU.bangGia.mo, { so: goi.length })],
        danhSach: goi.map((g) => dien(MAU.bangGia.dong, { ten: g.ten, gia: g.gia, ghiChu: thuongDau(g.ghiChuGia), moTa: g.moTa })),
        ket: MAU.bangGia.ket,
        hanhDong: [
          { kieu: "link", nhan: MAU.bangGia.xemBangGia, duongDan: "/#goi" },
          { kieu: "lien-he", nhan: MAU.bangGia.nhanBaoGia },
        ],
        goiY: MAU.bangGia.goiY,
        chuDe: "bang-gia",
      },
    });
  }

  const dungThu = goi.find((g) => g.id === "dung-thu") ?? goi[0];
  if (dungThu) {
    ds.push({
      tuKhoa: TU_KHOA.chayThu,
      traLoi: {
        doan: [dien(MAU.chayThu.mo, { ten: dungThu.ten, gia: thuongDau(dungThu.gia), moTa: thuongDau(dungThu.moTa) }), MAU.chayThu.trongGoi],
        danhSach: dungThu.quyenLoi,
        ket: thoiGian?.dap,
        hanhDong: [
          { kieu: "lien-he", nhan: dungThu.nutBam },
          { kieu: "link", nhan: MAU.xemCachTrienKhai, duongDan: "/#cach-lam" },
        ],
        goiY: MAU.chayThu.goiY,
        chuDe: "dung-thu",
      },
    });
  }

  if (trangChu.buocTrienKhai.length) {
    ds.push({
      tuKhoa: TU_KHOA.trienKhai,
      traLoi: {
        doan: [MAU.trienKhai.mo],
        danhSach: trangChu.buocTrienKhai.map((b, i) => dien(MAU.trienKhai.buoc, { so: i + 1, tieuDe: thuongDau(b.tieuDe), moTa: thuongDau(b.moTa) })),
        ket: thoiGian?.dap,
        hanhDong: [
          { kieu: "link", nhan: MAU.xemCachTrienKhai, duongDan: "/#cach-lam" },
          { kieu: "lien-he", nhan: MAU.trienKhai.datLich },
        ],
      },
    });
  }

  // Câu hỏi thường gặp: khớp theo chính câu hỏi và từ khoá thêm.
  const aiRieng = dsGiaiPhap.find((g) => g.slug === "ai-rieng-tren-du-lieu-rieng");
  for (const [id, tuKhoa] of Object.entries(TU_KHOA.cauHoi)) {
    const c = cauHoi(id);
    if (!c) continue;
    ds.push({
      tuKhoa: [c.hoi, ...tuKhoa],
      traLoi: {
        doan: [c.dap],
        hanhDong:
          id === "q3" && aiRieng
            ? [{ kieu: "link", nhan: dien(MAU.cauHoi.xemGiaiPhap, { ten: thuongDau(aiRieng.ten) }), duongDan: `/giai-phap/${aiRieng.slug}` }]
            : undefined,
        chuDe: id === "q3" && aiRieng ? aiRieng.slug : undefined,
        goiY: id === "q5" ? MAU.cauHoi.goiYSauThoiGian : undefined,
      },
    });
  }

  const gioiThieu = cauHoi("q1");
  ds.push({
    tuKhoa: [...(gioiThieu ? [gioiThieu.hoi] : []), ...TU_KHOA.gioiThieu],
    traLoi: {
      doan: [gioiThieu?.dap ?? site.moTa, MAU.gioiThieu.cacGiaiPhap],
      danhSach: dsGiaiPhap.map((g) => dien(MAU.gioiThieu.dong, { ten: g.ten, tomTat: thuongDau(g.tomTat) })),
      hanhDong: [{ kieu: "link", nhan: MAU.gioiThieu.xem, duongDan: "/giai-phap" }],
      goiY: dsGiaiPhap.slice(0, 4).map((g) => g.ten),
    },
  });

  for (const g of dsGiaiPhap) {
    ds.push({
      tuKhoa: [g.ten, g.tieuDe, ...(TU_KHOA.giaiPhap[g.slug] ?? [])],
      traLoi: {
        doan: [g.gioiThieu, dien(MAU.giaiPhap.phuHop, { ds: g.phuHop.map(thuongDau).join("; ") })],
        hanhDong: [
          { kieu: "link", nhan: MAU.giaiPhap.xemChiTiet, duongDan: `/giai-phap/${g.slug}` },
          { kieu: "lien-he", nhan: MAU.giaiPhap.nhanTuVan },
        ],
        goiY: MAU.giaiPhap.goiY,
        chuDe: g.slug,
      },
    });
  }

  if (trangChu.nganhNghe.length) {
    ds.push({
      // Tên ngành ghép nhiều ý ("Bệnh viện, phòng khám"): tách theo dấu phẩy, mỗi ý là một cụm từ khoá.
      tuKhoa: [...TU_KHOA.nganh, ...trangChu.nganhNghe.flatMap((n) => n.ten.split(","))],
      traLoi: {
        doan: [MAU.nganh.mo],
        danhSach: trangChu.nganhNghe.map((n) => n.ten),
        ket: MAU.nganh.ket,
        hanhDong: [{ kieu: "link", nhan: MAU.nganh.xemDemo, duongDan: "/#demo" }, LIEN_HE],
      },
    });
  }

  ds.push({
    tuKhoa: TU_KHOA.tuyenDung,
    traLoi: { doan: MAU.tuyenDung.doan, hanhDong: [{ kieu: "link", nhan: MAU.tuyenDung.xem, duongDan: "/tuyen-dung" }] },
  });
  ds.push({
    tuKhoa: TU_KHOA.tinTuc,
    traLoi: { doan: MAU.tinTuc.doan, hanhDong: [{ kieu: "link", nhan: MAU.tinTuc.xem, duongDan: "/tin-tuc" }] },
  });

  // Chuẩn hoá từ khoá một lần, lúc dựng bảng.
  return ds.map((m) => ({ ...m, tuKhoa: m.tuKhoa.map(chuanHoa).filter((k) => k.trim()) }));
}

/** Điểm của một mục: mỗi cụm từ khoá có trong câu hỏi cộng số từ của cụm (cụm dài, cụ thể thì nặng hơn). */
function chamDiem(cauHoi: string, muc: MucKienThuc): number {
  let diem = 0;
  for (const k of muc.tuKhoa) if (cauHoi.includes(k)) diem += k.trim().split(" ").length;
  return diem;
}

/** Mục điểm cao nhất (bằng điểm thì mục đứng trước thắng), không khớp gì thì null. */
function chonMuc(q: string, ds: MucKienThuc[]): MucKienThuc | null {
  let tot: MucKienThuc | null = null;
  let diemTot = 0;
  for (const muc of ds) {
    const d = chamDiem(q, muc);
    if (d > diemTot) {
      tot = muc;
      diemTot = d;
    }
  }
  return tot;
}

/**
 * Trợ lý tĩnh: lấy dữ liệu qua nguồn dữ liệu của web (tĩnh hoặc API), dựng bảng kiến thức một lần,
 * rồi dò từ khoá không dấu để chọn câu trả lời. Không gọi dịch vụ ngoài, chưa có AI thật.
 * `site` bỏ trống: lấy thông tin chung đang dùng (`laySite()`) lúc dựng bảng. Bảng dựng lại khi chữ hoặc thông tin chung đổi.
 */
export function taoTroLyTinh(nguon: NguonDuLieu, site?: CauHinhSite): TroLy {
  let kienThuc: Promise<MucKienThuc[]> | null = null;
  let theo: { chu: ChuTroLy; site: CauHinhSite } | null = null;
  const napKienThuc = () => {
    const hienTai = { chu: chuTroLy(), site: site ?? laySite() };
    if (!theo || theo.chu !== hienTai.chu || theo.site !== hienTai.site) {
      theo = hienTai;
      kienThuc = null;
    }
    return (kienThuc ??= Promise.all([nguon.layDanhSachGiaiPhap(), nguon.layTrangChu()]).then(([gp, tc]) => taoKienThuc(gp, tc, hienTai.site, hienTai.chu)));
  };

  return {
    async traLoi(cauHoi) {
      let ds: MucKienThuc[];
      try {
        ds = await napKienThuc();
      } catch {
        // Nguồn dữ liệu lỗi (API): lần sau thử nạp lại.
        kienThuc = null;
        return traLoiChuaHieu();
      }
      const q = chuanHoa(cauHoi);
      const tot = chonMuc(q, ds);
      if (!tot) return traLoiChuaHieu();
      // "Muốn tư vấn kiosk": trả lời kèm form, chủ đề lấy từ phần còn lại của câu (bỏ các cụm "muốn tư vấn", "gọi lại"...,
      // để "gọi lại" không bị hiểu là "gói").
      if (tot.traLoi.moFormSo && !tot.traLoi.chuDe) {
        const conLai = tot.tuKhoa.reduce((cau, k) => cau.replaceAll(k, " "), q);
        const chuDe = chonMuc(conLai, ds.filter((m) => m.traLoi.chuDe))?.traLoi.chuDe;
        if (chuDe) return { ...tot.traLoi, chuDe };
      }
      return tot.traLoi;
    },
  };
}
