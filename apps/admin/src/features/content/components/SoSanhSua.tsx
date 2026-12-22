import type { ChoSua, DongDanhSach } from "@/lib/kieu";

/*
 * Một chỗ sửa ở mục Trang: chữ đang chạy gạch đỏ, chữ mới xanh. Dùng ở hộp xác nhận xuất bản và ở Nhật ký.
 * Danh sách lặp thì chỉ kể mục thêm, mục bỏ, ô đổi chữ.
 */

const gon = (chu: string) => (chu.length > 200 ? `${chu.slice(0, 200)}…` : chu);

function CuMoi({ cu, moi }: { cu: string; moi: string }) {
  return (
    <span className="block break-words">
      {cu ? <del className="text-loi decoration-loi/50">{gon(cu)}</del> : null}
      {cu && moi ? <span className="mx-1.5 text-ink-3">→</span> : null}
      {moi ? <ins className="text-ok no-underline">{gon(moi)}</ins> : null}
    </span>
  );
}

const tenMuc = (r: DongDanhSach, cot: { k: string }[]) => cot.map((c) => r[c.k]?.trim()).find(Boolean) ?? "(trống)";

function DoiDanhSach({ cu, moi, cot }: { cu: DongDanhSach[]; moi: DongDanhSach[]; cot: { k: string; nhan: string }[] }) {
  const khoa = (r: DongDanhSach) => cot.map((c) => r[c.k] ?? "").join("\n");
  const coMoi = new Set(moi.map(khoa));
  const coCu = new Set(cu.map(khoa));
  const boDi = cu.filter((r) => !coMoi.has(khoa(r)));
  const themVao = moi.filter((r) => !coCu.has(khoa(r)));
  // Cùng số mục đổi: ghép từng cặp để chỉ ra đúng ô đã sửa. Khác số mục: kể mục bỏ, mục thêm.
  const tungO = boDi.length === themVao.length;
  return (
    <ul className="space-y-1">
      {cu.length !== moi.length ? (
        <li className="font-medium text-ink">
          {cu.length} mục → {moi.length} mục
        </li>
      ) : null}
      {tungO
        ? boDi.flatMap((r, i) =>
            cot
              .filter((c) => (r[c.k] ?? "") !== (themVao[i]?.[c.k] ?? ""))
              .map((c) => (
                <li key={`${i}-${c.k}`}>
                  <span className="text-xs text-ink-3">
                    {tenMuc(r, cot)} · {c.nhan}
                  </span>
                  <CuMoi cu={r[c.k] ?? ""} moi={themVao[i]?.[c.k] ?? ""} />
                </li>
              )),
          )
        : [...boDi.map((r) => ({ r, bo: true })), ...themVao.map((r) => ({ r, bo: false }))].map(({ r, bo }, i) => (
            <li key={i}>
              <span className="text-xs text-ink-3">{bo ? "Bỏ mục" : "Thêm mục"}</span> <CuMoi cu={bo ? tenMuc(r, cot) : ""} moi={bo ? "" : tenMuc(r, cot)} />
            </li>
          ))}
      {!boDi.length && !themVao.length && cu.length === moi.length ? <li className="text-ink-2">Đổi thứ tự các mục</li> : null}
    </ul>
  );
}

export function SoSanhSua({ c }: { c: ChoSua }) {
  return (
    <div className="py-2.5 text-sm">
      <p className="mb-1 text-xs font-medium text-ink-2">{c.noi}</p>
      {typeof c.cu === "string" || typeof c.moi === "string" ? <CuMoi cu={String(c.cu)} moi={String(c.moi)} /> : <DoiDanhSach cu={c.cu} moi={c.moi} cot={c.cot ?? []} />}
    </div>
  );
}
