import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TheBang, TieuDeThe } from "@/components/layout/Bang";
import { BangTheoPhan } from "@/features/content/components/TheSection";
import { trangDayDu } from "@/features/content/queries";
import { sectionChoClient } from "@/features/content/sang-client";
import { urlTrangMau } from "@/features/content/xem-tren-web";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ trang: string }>; searchParams: Promise<{ loc?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { trang } = await params;
  const du = await trangDayDu(trang).catch(() => null);
  return { title: du ? `${du.trang.ten} · Trang` : "Trang" };
}

/** Chữ của một trang: một thẻ bảng, mỗi phần là một nhóm dòng theo đúng thứ tự trên web. */
export default async function TrangNoiDung({ params, searchParams }: Props) {
  const [{ trang }, { loc }] = await Promise.all([params, searchParams]);
  const du = await trangDayDu(trang);
  if (!du) notFound();
  const { trang: t, chu, danhSach } = du;
  const urlTrang = await urlTrangMau(t._id, t.url || "/").catch(() => null);
  const ds = t.section.map((s) => sectionChoClient(s, chu, danhSach, t._id, urlTrang));
  return (
    <TheBang
      dau={
          <TieuDeThe
            ten={t.ten}
            mo={
              <>
                {t.url ? <span className="font-mono">{t.url}</span> : "Hiện ở mọi trang"} · {t.section.length} phần · {chu.length} ô chữ, xếp đúng thứ tự như trên web
              </>
            }
          />
      }
      chan={
        <p className="text-xs leading-relaxed text-ink-3">
          Cách viết: <b className="text-ink-2">**chữ**</b> là phần tô màu trên web · <b className="text-ink-2">{"{…}"}</b> là chỗ web tự điền số liệu (giữ nguyên) ·{" "}
          <b className="text-ink-2">[[chữ]]</b> là số liệu tạm chờ chốt. Rời ô là tự lưu nháp; bấm <b className="text-ink-2">Xuất bản</b> thì mọi trang có chỗ sửa mới lên web. <b className="text-ink-2">Xem trên web</b> mở bản đang chạy.
        </p>
      }
    >
      <BangTheoPhan key={t._id} ds={ds} locDau={loc === "da-sua"} />
    </TheBang>
  );
}
