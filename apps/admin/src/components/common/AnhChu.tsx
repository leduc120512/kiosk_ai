/**
 * Ô tròn chữ cái đầu thay ảnh đại diện (như cột người ở bảng Đề xuất của ERP Long Đỗ).
 * Lấy chữ đầu của hai từ cuối, bỏ phần trong ngoặc: "Quản trị (máy dev)" ra "QT", "Nguyễn Văn An" ra "VA".
 */
export function chuDau(ten: string): string {
  const tu = ten
    .replace(/\([^)]*\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!tu.length) return "?";
  return tu
    .slice(-2)
    .map((t) => t.charAt(0))
    .join("")
    .toLocaleUpperCase("vi");
}

export function AnhChu({ ten, nho = false }: { ten: string; nho?: boolean }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-brand-nhat font-semibold text-brand-chu ${nho ? "h-7 w-7 text-[0.625rem]" : "h-8 w-8 text-xs"}`}>
      {chuDau(ten)}
    </span>
  );
}
