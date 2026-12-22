import { notFound } from "next/navigation";
import { SuaBai } from "@/features/posts/components/SuaBai";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { dsAnh } from "@/features/media/queries";
import { motBai } from "@/features/posts/queries";
import { thongTinWeb } from "@/features/dashboard/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { nguoiDung } from "@/lib/nguoi-dung";

export const metadata = { title: "Sửa bài viết" };
export const dynamic = "force-dynamic";

export default async function SuaBaiViet({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ anh?: string }> }) {
  const [{ slug }, { anh: anhThem }] = await Promise.all([params, searchParams]);
  const moi = slug === "moi";
  let du;
  try {
    du = await Promise.all([moi ? Promise.resolve(null) : motBai(slug), dsAnh(), thongTinWeb(), nguoiDung()]);
  } catch (e) {
    return <LoiKetNoi muc="Bài viết" chiTiet={loiCua(e)} />;
  }
  const [b, anh, web, ai] = du;
  if (!moi && !b) notFound();
  const dsChon = anh.map((a) => ({ duong: a.duong, ten: a.ten, thuMuc: a.thuMuc, alt: a.alt }));
  return (
    <>
      <DauTrang
        muc="Bài viết"
        hrefMuc="/bai-viet"
        veLai="/bai-viet"
        tieuDe={moi ? "Viết bài mới" : b?.trangThai === "da-xoa" ? "Bài viết đã xoá" : "Sửa bài viết"}
      />
      <ThanTrang>
        <SuaBai
          key={b ? `${b._id}|${b.suaLuc?.getTime() ?? 0}|${b.trangThai}` : "moi"}
          slugCu={b?._id ?? null}
          trangThai={b?.trangThai ?? "nhap"}
          ngayDang={b?.ngayDang ? ngayGio(new Date(b.ngayDang)) : ""}
          suaLuc={b?.suaLuc ? ngayGio(b.suaLuc) : ""}
          urlWeb={web.urlWeb}
          dsAnh={dsChon}
          anhSan={dsChon.find((a) => a.duong === anhThem)}
          dau={{
            tieuDe: b?.tieuDe ?? "",
            slug: b?.slug ?? "",
            tomTat: b?.tomTat ?? "",
            noiDung: (b?.noiDung ?? []).join("\n\n"),
            chuDe: b?.chuDe ?? "Tin công ty",
            anh: b?.anh ?? "",
            moTaAnh: b?.moTaAnh ?? "",
            bieuTuong: b?.bieuTuong ?? "sao",
            mauBia: b?.mauBia ?? "xanh",
            noiBat: b?.noiBat ?? false,
            khongIndex: b?.khongIndex ?? false,
            video: b?.video ?? null,
            tacGia: b?.tacGia ?? ai,
          }}
        />
      </ThanTrang>
    </>
  );
}
