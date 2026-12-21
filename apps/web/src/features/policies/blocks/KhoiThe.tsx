import type { CotSoSanh } from "@kiosk-ai/shared/types";
import { DaiVuot } from "@/components/slider/DaiVuot";
import { LOP_RAY } from "@/components/slider/lop-ray";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { boKyHieu, ChuChinhSach } from "../ChuChinhSach";
import { OHinh, OHinhDam } from "../HinhHaiLop";
import { type KhoiKieu, LOP_MO_TA_THE, LOP_TEN_THE } from "./kieu";
import { NhanMau } from "./NhanMau";

/** Các bước nối nhau bằng mũi tên (web), thẻ vuốt (mobile). */
export function KhoiCacBuoc({ b }: { b: KhoiKieu<"cac-buoc"> }) {
  return (
    <DaiVuot nhan={chu("Các bước")} ten={b.ds.map((m, i) => chu("Bước {so}: {ten}", { so: i + 1, ten: m.tieuDe }))}>
      <ol data-ray className={cn(LOP_RAY, "dai-truot sm:grid sm:auto-cols-fr sm:grid-flow-col sm:gap-4")}>
        {b.ds.map((m, i) => (
          <li key={m.tieuDe} className="group relative w-[76%] rounded-2xl bg-soft p-5 sm:w-auto">
            <div className="flex items-center gap-3 sm:block">
              <OHinhDam khoa={m.hinh} />
              <p className="text-[0.8125rem] font-medium text-brand sm:mt-4">{chu("Bước {so}", { so: i + 1 })}</p>
            </div>
            <h3 className={cn(LOP_TEN_THE, "mt-3 sm:mt-0.5")}>{m.tieuDe}</h3>
            <p className={cn(LOP_MO_TA_THE, "sm:mt-1.5")}>
              <ChuChinhSach chu={m.moTa} />
            </p>
            <span
              aria-hidden="true"
              className="absolute top-7.5 -right-[1.4rem] z-1 hidden size-7 place-items-center rounded-full border border-line bg-white sm:grid sm:group-last:hidden"
            >
              <svg viewBox="0 0 24 24" className="size-3.5 fill-none stroke-brand stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </span>
          </li>
        ))}
      </ol>
    </DaiVuot>
  );
}

/** Lưới thẻ có biểu tượng. */
export function KhoiLuoiThe({ b }: { b: KhoiKieu<"luoi-the"> }) {
  const ten = b.ds.map((m) => m.tieuDe);
  return (
    <DaiVuot nhan={ten.join(", ")} ten={ten}>
      <ul
        data-ray
        className={cn(
          LOP_RAY,
          "dai-truot sm:grid sm:gap-4",
          b.haiCot ? "sm:grid-cols-[repeat(auto-fit,minmax(20rem,1fr))]" : "sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]",
        )}
      >
        {b.ds.map((m) => (
          <li
            key={m.tieuDe}
            className={cn(
              "flex w-[68%] flex-col gap-3.5 rounded-2xl border border-line bg-white p-5 transition sm:w-auto sm:gap-4 sm:hover:border-brand-vien sm:hover:shadow-lg sm:hover:shadow-ink/5",
              b.haiCot && "sm:flex-row",
            )}
          >
            <OHinh khoa={m.hinh} />
            <div>
              <h3 className={LOP_TEN_THE}>{m.tieuDe}</h3>
              <p className={LOP_MO_TA_THE}>
                <ChuChinhSach chu={m.moTa} />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </DaiVuot>
  );
}

/** Thẻ có một con số, một mức lớn ở giữa (giới hạn, thời hạn bảo hành). */
export function KhoiOSo({ b }: { b: KhoiKieu<"o-so"> }) {
  const ten = b.ds.map((m) => m.nhan);
  return (
    <DaiVuot nhan={ten.join(", ")} ten={ten}>
      <ul data-ray className={cn(LOP_RAY, "dai-truot sm:grid sm:grid-cols-2 sm:gap-4")}>
        {b.ds.map((m) => (
          <li
            key={m.nhan}
            className="flex w-[70%] flex-col items-start gap-3.5 rounded-2xl border border-line bg-white p-5 sm:w-auto sm:flex-row sm:gap-4 sm:p-5.5"
          >
            <OHinh khoa={m.hinh} />
            <div>
              <p className="text-sm text-mute">{m.nhan}</p>
              <h3 className="mt-0.5 text-xl leading-snug text-ink">
                <ChuChinhSach chu={m.giaTri} />
              </h3>
              <p className={LOP_MO_TA_THE}>{m.moTa}</p>
            </div>
          </li>
        ))}
      </ul>
    </DaiVuot>
  );
}

/** Danh sách có nhãn trạng thái. Web: các dòng trong một khung; mobile: thẻ vuốt, nhãn ở góc phải trên của thẻ. */
export function KhoiTrangThai({ b }: { b: KhoiKieu<"trang-thai"> }) {
  const ten = b.ds.map((m) => m.tieuDe);
  return (
    <DaiVuot nhan={ten.join(", ")} ten={ten}>
      <ul data-ray className={cn(LOP_RAY, "dai-truot sm:block sm:rounded-2xl sm:border sm:border-line")}>
        {b.ds.map((m) => (
          <li
            key={m.tieuDe}
            className="relative flex w-[76%] flex-col items-start gap-3 rounded-2xl border border-line bg-white p-5 sm:w-auto sm:flex-row sm:items-center sm:gap-5 sm:rounded-none sm:border-0 sm:border-b sm:bg-transparent sm:px-5 sm:py-4 sm:last:border-0"
          >
            <OHinh khoa={m.hinh} />
            <div className="sm:flex-1">
              <h3 className={LOP_TEN_THE}>{m.tieuDe}</h3>
              <p className={cn(LOP_MO_TA_THE, "sm:mt-0.5")}>
                <ChuChinhSach chu={m.moTa} />
              </p>
            </div>
            <NhanMau nhan={m.nhan} className="absolute top-7.5 right-5 sm:static" />
          </li>
        ))}
      </ul>
    </DaiVuot>
  );
}

const MAU_COT: Record<CotSoSanh["mau"], { nen: string; hinh: string; dong: string }> = {
  xanh: { nen: "bg-brand-nhat", hinh: "shadow-md", dong: "dau-tich dau-tich-brand" },
  xam: { nen: "bg-soft", hinh: "bg-white bg-none text-ink shadow-none ring-1 ring-line", dong: "dau-tich dau-tich-brand" },
  xanhla: { nen: "bg-thanh-cong-nhat", hinh: "from-thanh-cong to-thanh-cong-dam shadow-md shadow-thanh-cong/25", dong: "dau-tich" },
  khong: {
    nen: "bg-soft",
    hinh: "bg-white bg-none text-mute shadow-none ring-1 ring-line",
    dong: "relative pl-6 before:absolute before:top-[0.8em] before:left-1 before:h-0.5 before:w-2.5 before:rounded-full before:bg-mute/60",
  },
};

/** So sánh hai bên, mỗi bên một danh sách. */
export function KhoiSoSanh({ b }: { b: KhoiKieu<"so-sanh"> }) {
  const ten = b.ds.map((c) => c.ten);
  return (
    <DaiVuot nhan={ten.join(" " + chu("và") + " ")} ten={ten}>
      <div data-ray className={cn(LOP_RAY, "dai-truot sm:grid sm:grid-cols-2 sm:gap-4")}>
        {b.ds.map((c) => {
          const mau = MAU_COT[c.mau];
          return (
            <div key={c.ten} className={cn("w-[86%] rounded-2xl p-5 sm:w-auto sm:p-6", mau.nen)}>
              <div className="flex items-center gap-3">
                <OHinhDam khoa={c.hinh} className={cn("size-11", mau.hinh)} lopHinh="size-6" />
                <h3 className="text-lg text-ink">{c.ten}</h3>
              </div>
              <ul className="mt-4 grid gap-2.5">
                {c.ds.map((m) => (
                  <li key={m} className={mau.dong}>
                    <ChuChinhSach chu={m} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </DaiVuot>
  );
}

const KENH = {
  hotline: { ten: "Hotline", nen: "bg-brand" },
  zalo: { ten: "Zalo", nen: "bg-zalo" },
  email: { ten: "Email", nen: "bg-ink" },
} as const;

/** Kênh hỗ trợ: hotline, Zalo, email. */
export function KhoiKenhHoTro({ b }: { b: KhoiKieu<"kenh-ho-tro"> }) {
  return (
    <DaiVuot nhan={chu("Kênh hỗ trợ")} ten={b.ds.map((m) => `${KENH[m.kenh].ten}: ${boKyHieu(m.giaTri)}`)}>
      <ul data-ray className={cn(LOP_RAY, "dai-truot sm:grid sm:grid-cols-3 sm:gap-4")}>
        {b.ds.map((m) => {
          const { ten, nen } = KENH[m.kenh];
          return (
            <li key={m.kenh} className="w-[68%] rounded-2xl border border-line bg-white p-5 sm:w-auto sm:p-5.5">
              <div className="flex items-center gap-3 sm:block">
                {m.kenh === "zalo" ? (
                  <span
                    aria-hidden="true"
                    className={cn("grid size-12 place-items-center rounded-full text-[0.8125rem] font-bold text-white shadow-lg shadow-ink/15", nen)}
                  >
                    Zalo
                  </span>
                ) : (
                  <OHinhDam khoa={m.kenh === "hotline" ? "dienthoai" : "thu"} className={cn("bg-none shadow-ink/15", nen)} />
                )}
                <h3 className="text-sm font-medium text-mute sm:mt-4">{ten}</h3>
              </div>
              <p className="mt-3 text-xl leading-snug font-semibold text-ink sm:mt-0.5">
                <ChuChinhSach chu={m.giaTri} />
              </p>
              <p className={cn(LOP_MO_TA_THE, "sm:mt-2")}>{m.moTa}</p>
            </li>
          );
        })}
      </ul>
    </DaiVuot>
  );
}
