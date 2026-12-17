import Image from "next/image";
import Link from "next/link";
import type { VideoTimThay } from "@kiosk-web/shared/utils";
import { NutVideo } from "@/features/video/NutVideo";
import { OPhat } from "@/features/video/OPhat";

/** Thẻ một video: bấm ảnh thì phát tại chỗ, bấm tên thì sang trang nói kỹ hơn. */
export function TheVideo({ v }: { v: VideoTimThay }) {
  return (
    <article className="grid content-start gap-3">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-soft">
        <Image src={v.video.anhBia} alt="" fill sizes="(min-width: 40rem) 30vw, 100vw" className="object-cover" />
        <NutVideo video={v.video} tai={v.video.anhBia} kieu="phu" />
        <OPhat ten={v.video.anhBia} />
      </div>
      <div className="grid gap-1">
        <h3 className="text-base leading-snug sm:text-lg">
          <Link href={v.duongDan} className="transition-colors hover:text-brand">
            {v.video.ten}
          </Link>
        </h3>
        <p className="text-sm text-txt">{v.moTa}</p>
      </div>
    </article>
  );
}
