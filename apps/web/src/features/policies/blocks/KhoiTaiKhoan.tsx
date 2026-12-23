import Image from "next/image";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { ChuChinhSach } from "../ChuChinhSach";
import { NutChep } from "../NutChep";
import type { KhoiKieu } from "./kieu";

/** Thẻ tài khoản nhận tiền và cách ghi nội dung chuyển khoản. Chưa có số tài khoản thì ẩn thẻ. Nút Chép chỉ hiện khi đã có số tài khoản thật. */
export function KhoiTaiKhoan({ b }: { b: KhoiKieu<"tai-khoan"> }) {
  return (
    <div className={cn("grid gap-3 sm:gap-4", b.soTaiKhoan && "sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]")}>
      {b.soTaiKhoan ? (
        <div className="relative isolate flex min-h-56 flex-col justify-between overflow-hidden rounded-3xl bg-ink p-5.5 text-white shadow-xl shadow-ink/20 sm:min-h-60 sm:p-7">
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-1 bg-[radial-gradient(28rem_18rem_at_100%_0%,color-mix(in_srgb,var(--color-brand)_75%,transparent),transparent),radial-gradient(20rem_14rem_at_0%_120%,color-mix(in_srgb,var(--color-brand-dam)_90%,transparent),transparent)]"
          />
          <div className="flex items-start justify-between gap-4">
            <Image src="/images/logo-kiosk-ai-nen-toi.webp" alt="Kiosk AI" width={151} height={40} className="h-9 w-auto" />
            <span className="rounded-full bg-white/15 px-3 py-1 text-[0.8125rem]">{chu("Tài khoản công ty")}</span>
          </div>
          {b.soTaiKhoan ? (
            <div>
              <p className="text-sm text-white/70">{chu("Số tài khoản")}</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="text-2xl font-semibold tracking-wide sm:text-[1.75rem]">
                  <ChuChinhSach chu={b.soTaiKhoan} toi />
                </p>
                {b.soTaiKhoan.includes("[[") ? null : <NutChep chu={b.soTaiKhoan} nhan={chu("Chép số tài khoản")} />}
              </div>
            </div>
        ) : null}
        <dl className="grid grid-cols-2 gap-4 text-sm">
          {b.chuTaiKhoan ? (
            <div>
              <dt className="text-white/70">{chu("Chủ tài khoản")}</dt>
              <dd className="mt-0.5 font-medium">
                <ChuChinhSach chu={b.chuTaiKhoan} toi />
              </dd>
            </div>
          ) : null}
          {b.nganHang ? (
            <div>
              <dt className="text-white/70">{chu("Ngân hàng")}</dt>
              <dd className="mt-0.5 font-medium">
                <ChuChinhSach chu={b.nganHang} toi />
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      ) : null}
      {b.noiDung.length > 0 ? (
        <div className="flex flex-col justify-center rounded-3xl bg-soft p-5.5 sm:p-7">
          <h3 className="text-lg text-ink">{chu("Nội dung chuyển khoản")}</h3>
          <p className="mt-1.5 sm:text-base">{chu("Ghi theo thứ tự này để chúng tôi nhận ra khoản tiền ngay.")}</p>
          <dl className="mt-4 grid max-w-96 grid-cols-3 gap-2">
            {b.noiDung.map((n) => (
              <div key={n.ma} className="flex flex-col-reverse justify-end rounded-2xl border border-line bg-white px-2.5 py-2.5">
                <dt className="text-xs leading-snug text-mute sm:text-[0.8125rem]">{n.nhan}</dt>
                <dd className="font-semibold tracking-wide text-ink">{n.ma}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3.5 text-sm text-mute">{b.viDu}</p>
        </div>
      ) : null}
    </div>
  );
}
