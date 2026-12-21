import { bang } from "../db/collections.js";

/** Mã theo ngày giờ Việt Nam: KA-261219-0001 (bộ đếm từng ngày trong web_bo_dem, tăng nguyên tử). */
export async function sinhMa(dau: string): Promise<string> {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", year: "2-digit", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const lay = (t: string) => p.find((x) => x.type === t)?.value ?? "00";
  const ngay = `${dau}-${lay("year")}${lay("month")}${lay("day")}`;
  const d = await bang().boDem.findOneAndUpdate({ _id: ngay }, { $inc: { so: 1 } }, { upsert: true, returnDocument: "after" });
  return `${ngay}-${String(d?.so ?? 1).padStart(4, "0")}`;
}
