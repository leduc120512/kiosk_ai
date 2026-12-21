import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TheBang, TieuDeThe } from "@/components/layout/Bang";
import { DauBangChu } from "@/features/content/components/OChu";
import { NhomSection } from "@/features/content/components/TheSection";
import { trangDayDu } from "@/features/content/queries";
import { sectionChoClient } from "@/features/content/sang-client";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ trang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { trang } = await params;
  const du = await trangDayDu(trang).catch(() => null);
  return { title: du ? `${du.trang.ten} · Trang web` : "Trang web" };
}

/** Chữ của một trang web: một thẻ bảng, mỗi section là một nhóm dòng theo đúng thứ tự trên web. */
export default async function TrangNoiDung({ params }: Props) {
  const { trang } = await params;
  const du = await trangDayDu(trang);
  if (!du) notFound();
  const { trang: t, chu, danhSach } = du;
  const ds = t.section.map((s) => sectionChoClient(s, chu, danhSach));
  return (
    <TheBang
      dau={
        <>
          <TieuDeThe
            ten={t.ten}
            mo={
              <>
                {t.url ? <span className="font-mono">{t.url}</span> : "Hiện ở mọi trang"} · {t.section.length} section · {chu.length} ô chữ, xếp đúng thứ tự từ trên xuống như trên web
              </>
            }
          />
          <nav aria-label="Nhảy tới section" className="flex basis-full flex-wrap gap-1.5">
            {ds.map((s, i) => (
              <a key={s.id} href={`#sec-${s.id}`} className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-line bg-the px-2.5 text-xs text-ink-2 transition hover:border-brand-vien hover:text-brand-chu">
                <b className="text-ink-3 tabular-nums">{i + 1}</b>
                {s.ten}
              </a>
            ))}
          </nav>
        </>
      }
      chan={
        <p className="text-xs leading-relaxed text-ink-3">
          Cách viết: <b className="text-ink-2">**chữ**</b> là phần tô màu trên web · <b className="text-ink-2">{"{…}"}</b> là chỗ web tự điền số liệu (giữ nguyên) ·{" "}
          <b className="text-ink-2">[[chữ]]</b> là số liệu tạm chờ chốt. Sửa xong rời ô là lưu nháp; bấm <b className="text-ink-2">Xuất bản</b> mới lên web.
        </p>
      }
    >
      <table className="w-full text-sm sm:table-fixed">
        <DauBangChu />
        {ds.map((s, i) => (
          <NhomSection key={s.id} s={s} so={i + 1} />
        ))}
      </table>
    </TheBang>
  );
}
