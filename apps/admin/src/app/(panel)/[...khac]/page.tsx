import { notFound } from "next/navigation";

export const metadata = { title: "Không tìm thấy trang" };
export const dynamic = "force-dynamic";

/** Hứng mọi đường dẫn không có trang để báo 404 trong khung quản trị (not-found.tsx cùng cấp), không ra trang trắng. */
export default function DuongLa(): never {
  notFound();
}
