import type { Metadata } from "next";
import { KhongTimThay } from "@/components/common/KhongTimThay";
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

/** Chữ của một trang: một thẻ, mỗi phần một nhóm theo đúng thứ tự trên web, mở phần nào thì xem trước phần đó. */
export default async function TrangNoiDung({ params, searchParams }: Props) {
  const [{ trang }, { loc }] = await Promise.all([params, searchParams]);
  const du = await trangDayDu(trang);
  if (!du) return <KhongTimThay muc="Trang" loai="trang" ma={trang} ve="/noi-dung" nutVe="Về mục Trang" />;
  const { trang: t, chu, danhSach } = du;
  const urlTrang = await urlTrangMau(t._id, t.url || "/").catch(() => null);
  const ds = t.section.map((s) => sectionChoClient(s, chu, danhSach, t._id, urlTrang));
  return (
    <TheBang
      dinh
      chan={
        <p className="text-xs leading-relaxed text-ink-3">
          Cách viết: <b className="text-ink-2">**chữ**</b> là phần tô màu trên web · <b className="text-ink-2">{"{…}"}</b> là chỗ web tự điền số liệu (giữ nguyên) ·{" "}
          <b className="text-ink-2">[[chữ]]</b> là số liệu tạm chờ chốt. Rời ô là tự lưu nháp (hoặc Ctrl + S), Enter sang ô kế tiếp; bấm <b className="text-ink-2">Xuất bản</b> để xem lại các chỗ sửa rồi mới đưa lên web.
        </p>
      }
    >
      <BangTheoPhan
        key={t._id}
        tieuDe={
          <TieuDeThe
            ten={t.ten}
            mo={
              <>
                {t.url ? <span className="font-mono">{t.url}</span> : "Hiện ở mọi trang"} · {t.section.length} phần · {chu.length} ô chữ
              </>
            }
          />
        }
        ds={ds}
        url={urlTrang}
        locDau={loc === "da-sua"}
      />
    </TheBang>
  );
}
