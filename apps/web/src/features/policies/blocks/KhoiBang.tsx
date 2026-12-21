import type { OBang } from "@kiosk-ai/shared/types";
import { DaiVuot } from "@/components/slider/DaiVuot";
import { LOP_RAY } from "@/components/slider/lop-ray";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { boKyHieu, ChuChinhSach } from "../ChuChinhSach";
import { OHinh } from "../HinhHaiLop";
import type { KhoiKieu } from "./kieu";
import { NhanMau } from "./NhanMau";

const CHAM_MUC_DO = {
  "khan-cap": "bg-loi ring-loi/15",
  cao: "bg-highlight-dam ring-highlight-dam/20",
  thuong: "bg-brand ring-brand/15",
} as const;

/** Bề rộng cột đầu theo số cột. */
const RONG_COT_DAU: Record<number, string> = { 2: "sm:w-[36%]", 3: "sm:w-[34%]", 4: "sm:w-[25%]" };

const chuCuaO = (o: OBang): string => boKyHieu(typeof o === "string" ? o : "nhan" in o ? o.nhan.chu : o.chu);

function NoiDungO({ o }: { o: OBang }) {
  if (typeof o === "string") return <ChuChinhSach chu={o} />;
  if ("nhan" in o) return <NhanMau nhan={o.nhan} />;
  if ("hinh" in o) {
    return (
      <span className="flex items-center gap-3">
        <OHinh khoa={o.hinh} nho />
        <span>
          <ChuChinhSach chu={o.chu} />
        </span>
      </span>
    );
  }
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden="true" className={cn("size-2.5 flex-none rounded-full ring-4", CHAM_MUC_DO[o.mucDo])} />
      <ChuChinhSach chu={o.chu} />
    </span>
  );
}

/** Bảng. Web: bảng có khung. Mobile: mỗi hàng là một thẻ trong dải vuốt, tên cột bên trái, giá trị bên phải. */
export function KhoiBang({ b }: { b: KhoiKieu<"bang"> }) {
  const tenHang = b.hang.map((h) => chuCuaO(h[0] ?? ""));
  return (
    <DaiVuot nhan={chu("Bảng: {cot}", { cot: b.cot.join(", ") })} ten={tenHang} className="sm:overflow-hidden sm:rounded-2xl sm:border sm:border-line">
      <table className="block w-full text-left sm:table">
        <thead className="sr-only sm:not-sr-only sm:table-header-group">
          <tr className="bg-soft">
            {b.cot.map((c) => (
              <th key={c} scope="col" className="px-5 py-3 text-sm font-medium text-mute">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody data-ray className={cn(LOP_RAY, "dai-truot sm:table-row-group")}>
          {b.hang.map((h, i) => (
            <tr
              key={tenHang[i]}
              className="block w-[84%] overflow-hidden rounded-2xl border border-line bg-white transition-colors sm:table-row sm:w-auto sm:rounded-none sm:border-0 sm:border-t sm:bg-transparent sm:hover:bg-brand-nhat/50"
            >
              {h.map((o, j) =>
                j === 0 ? (
                  <th
                    key={j}
                    scope="row"
                    className={cn(
                      "block bg-soft px-4 py-3 font-medium text-ink sm:table-cell sm:bg-transparent sm:px-5 sm:py-4 sm:align-middle",
                      RONG_COT_DAU[h.length],
                    )}
                  >
                    <NoiDungO o={o} />
                  </th>
                ) : (
                  <td
                    key={j}
                    className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-line/70 px-4 py-2.5 leading-relaxed sm:table-cell sm:border-0 sm:px-5 sm:py-4 sm:align-middle sm:text-base"
                  >
                    <span aria-hidden="true" className="text-sm text-mute sm:hidden">
                      {b.cot[j]}
                    </span>
                    <span>
                      <NoiDungO o={o} />
                    </span>
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </DaiVuot>
  );
}
