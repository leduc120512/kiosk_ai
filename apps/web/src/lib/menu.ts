import type { KhoaBieuTuong, MucMenu } from "@kiosk-ai/shared/types";
import { demChuDe, dinhDangLuong, dinhDangNgay, laySite } from "@kiosk-ai/shared/utils";
import { chu } from "./chu";
import { duLieu } from "./du-lieu";

/** Một dòng trong bảng đổ xuống. */
export interface MucCon {
  nhan: string;
  duongDan: string;
  moTa?: string;
  bieuTuong?: KhoaBieuTuong;
}

export interface NhomMucCon {
  ten?: string;
  ds: MucCon[];
}

/** Một mục trên menu header. Không có `duongDan` thì mục đó chỉ để mở bảng (Chính sách). */
export interface MucHeader {
  nhan: string;
  duongDan?: string;
  /** Các nhóm trong bảng đổ xuống. Ở menu mobile chỉ hiện nhóm đầu. */
  nhom?: NhomMucCon[];
  /** Link cuối bảng, dẫn tới trang danh sách đầy đủ. */
  tatCa?: MucMenu;
}

const SO_BAI_MOI = 3;
const SO_VI_TRI = 6;

const BIEU_TUONG_CHINH_SACH: Record<string, KhoaBieuTuong> = {
  "/dieu-khoan-dich-vu": "hanhchinh",
  "/chinh-sach-bao-mat": "khoa",
  "/bao-ve-du-lieu-ca-nhan": "khien",
  "/chinh-sach-thanh-toan": "vi",
  "/chinh-sach-dung-thu": "qua",
  "/ho-tro-bao-hanh": "tainghe",
  "/huy-dich-vu-hoan-tien": "vong",
};

/** Biểu tượng của một trang chính sách, theo đường dẫn. */
export const bieuTuongChinhSach = (duongDan: string): KhoaBieuTuong => BIEU_TUONG_CHINH_SACH[duongDan] ?? "chungtu";

const BIEU_TUONG_CHU_DE: Record<string, KhoaBieuTuong> = {
  "Câu chuyện triển khai": "sach",
  "Tin công ty": "sao",
  "Kiến thức AI": "agent",
  "Dữ liệu và bảo mật": "khien",
  "Sự kiện": "lich",
};

/** Phần đổ xuống của từng trang, theo đường dẫn trong `menuChinh`. */
async function layMucCon(): Promise<Record<string, Pick<MucHeader, "nhom" | "tatCa">>> {
  const [giaiPhap, baiViet, viTri] = await Promise.all([duLieu.layDanhSachGiaiPhap(), duLieu.layDanhSachBaiViet(), duLieu.layViTriTuyenDung()]);
  return {
    "/giai-phap": {
      nhom: [{ ds: giaiPhap.map((g) => ({ nhan: g.ten, duongDan: `/giai-phap/${g.slug}`, moTa: g.tomTat, bieuTuong: g.bieuTuong })) }],
      tatCa: { nhan: chu("Xem tất cả giải pháp"), duongDan: "/giai-phap" },
    },
    "/tin-tuc": {
      nhom: [
        {
          ten: chu("Chủ đề"),
          ds: demChuDe(baiViet).map(({ ten, so }) => ({
            nhan: ten,
            duongDan: `/tin-tuc?${new URLSearchParams({ chuDe: ten })}`,
            moTa: chu("{so} bài viết", { so }),
            bieuTuong: BIEU_TUONG_CHU_DE[ten] ?? "sach",
          })),
        },
        {
          ten: chu("Bài mới nhất"),
          ds: baiViet.slice(0, SO_BAI_MOI).map((b) => ({ nhan: b.tieuDe, duongDan: `/tin-tuc/${b.slug}`, moTa: dinhDangNgay(b.ngayDang) })),
        },
      ],
      tatCa: { nhan: chu("Xem tất cả bài viết"), duongDan: "/tin-tuc" },
    },
    "/tuyen-dung": {
      nhom: [
        {
          ds: viTri
            .slice(0, SO_VI_TRI)
            .map((v) => ({ nhan: v.ten, duongDan: `/tuyen-dung/${v.id}`, moTa: `${v.phongBan}, ${dinhDangLuong(v.luong)}`, bieuTuong: v.bieuTuong })),
        },
      ],
      tatCa: { nhan: chu("Xem cả {so} vị trí đang tuyển", { so: viTri.length }), duongDan: "/tuyen-dung" },
    },
  };
}

/** Menu header: `menuChinh` kèm bảng đổ xuống, thêm mục Chính sách ở cuối. Chỉ gọi ở server. Bảng không có dòng nào thì bỏ. */
export async function layMenuHeader(): Promise<MucHeader[]> {
  const con = await layMucCon();
  const site = laySite();
  return [
    ...site.menuChinh.map(({ nhan, duongDan }): MucHeader => {
      const c = con[duongDan];
      return c?.nhom?.some((n) => n.ds.length > 0) ? { nhan, duongDan, ...c } : { nhan, duongDan };
    }),
    {
      nhan: chu("Chính sách"),
      nhom: [{ ds: site.chinhSach.map(({ nhan, duongDan }) => ({ nhan, duongDan, bieuTuong: bieuTuongChinhSach(duongDan) })) }],
    },
  ];
}
