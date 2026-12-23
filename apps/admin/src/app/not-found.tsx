import Link from "@/components/common/Link";

export default function KhongThay() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="space-y-2 text-center">
        <h1 className="text-lg font-bold">Không thấy trang này</h1>
        <Link href="/" className="text-sm text-brand-chu hover:underline">
          Về Bảng tin
        </Link>
      </div>
    </main>
  );
}
