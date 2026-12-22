import type { GiaiPhap } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

/** "Phù hợp khi" và "Bạn nhận được", hai cột cạnh nhau ở desktop. Danh sách nào trống thì ẩn cả tên cột. */
export function HaiDanhSach({ g, className }: { g: GiaiPhap; className?: string }) {
  const dsCot = [
    { ten: chu("Phù hợp khi"), ds: g.phuHop },
    { ten: chu("Bạn nhận được"), ds: g.nhanDuoc },
  ].filter((cot) => cot.ds.length > 0);
  if (dsCot.length === 0) return null;
  return (
    <div className={cn("grid content-start gap-5", dsCot.length > 1 && "sm:grid-cols-2", className)}>
      {dsCot.map((cot) => (
        <div key={cot.ten}>
          <h3 className="text-[0.9375rem]">{cot.ten}</h3>
          <ul className="mt-2.5 grid gap-2 text-[0.9375rem] text-txt">
            {cot.ds.map((m) => (
              <li key={m} className="dau-tich">
                {m}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
