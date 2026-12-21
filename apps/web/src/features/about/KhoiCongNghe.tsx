import Image from "next/image";
import { KhiHien } from "@/components/motion/KhiHien";
import { Khoi } from "@/components/ui/Khoi";
import { Nhan } from "@/components/ui/Nhan";
import { chu, chuNoi } from "@/lib/chu";
import { cn } from "@/lib/cn";

const LOP_TANG = "grid gap-3 rounded-2xl border p-4.5 sm:px-6 sm:py-5";
const LOP_MUC = "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium";

/** Một tầng của sơ đồ: nơi hỏi, lõi AI, hệ thống có sẵn. */
function Tang({ ten, ds, loi = false }: { ten: string; ds: string[]; loi?: boolean }) {
  return (
    <div className={cn(LOP_TANG, loi ? "border-ink bg-ink text-white shadow-2xl shadow-ink/30" : "border-line bg-white")}>
      <p className={cn("flex items-center gap-2.5 text-[0.8125rem] font-semibold", loi ? "text-white/65" : "text-mute")}>
        {loi ? <Image src="/images/logo-k.webp" alt="" width={22} height={22} className="size-5.5 rounded-md bg-white object-contain p-0.5" /> : null}
        {ten}
      </p>
      <ul className="flex flex-wrap gap-2">
        {ds.map((m) => (
          <li key={m} className={cn(LOP_MUC, loi ? "border-white/15 bg-white/7" : "border-line bg-white")}>
            {loi ? <i className="size-1.5 flex-none rounded-full bg-brand-vien" /> : null}
            {m}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Hai đường nối giữa hai tầng: câu hỏi đi xuống, câu trả lời đi lên. */
function OngNoi() {
  return (
    <div className="flex h-10 gap-30 pl-11">
      {["bg-brand", "bg-thanh-cong [animation-delay:0.9s] [animation-direction:reverse]"].map((mau) => (
        <i key={mau} className="relative w-0.5 bg-[repeating-linear-gradient(var(--color-cham)_0_0.25rem,transparent_0.25rem_0.5rem)]">
          <i className={cn("absolute top-0 -left-0.75 size-2 animate-chay-doc rounded-full", mau)} />
        </i>
      ))}
    </div>
  );
}

export function KhoiCongNghe() {
  return (
    <Khoi>
      <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:gap-20">
        <div data-aos="fade-up" className="grid gap-3.5">
          <Nhan>{chu("Công nghệ")}</Nhan>
          <h2 className="text-2xl leading-tight sm:text-3xl">
            {chuNoi("AI nằm giữa người dùng và **hệ thống bạn đang có**")}
          </h2>
          <p className="leading-relaxed text-txt">
            {chu(
              "Người dùng hỏi ở kênh quen thuộc. Lõi AI của Kiosk AI hiểu câu hỏi, tra trong tài liệu và dữ liệu của bạn, rồi trả lời hoặc thao tác thay. Hệ thống cũ giữ nguyên.",
            )}
          </p>
          <ul className="mt-1 grid gap-2 text-[0.9375rem] text-txt">
            <li className="dau-tich">{chu("Không thay hệ thống đang dùng")}</li>
            <li className="dau-tich">{chu("Dữ liệu đặt tại Việt Nam hoặc máy chủ riêng")}</li>
            <li className="dau-tich">{chu("Phân quyền theo đúng tài khoản người dùng")}</li>
          </ul>
        </div>
        <KhiHien nhan={chu("Sơ đồ: người dùng hỏi ở website, phần mềm, kiosk, Zalo; lõi AI xử lý; kết nối với ERP, CRM, kế toán, kho tài liệu")}>
          <Tang ten={chu("Nơi người dùng hỏi")} ds={["Website", chu("Phần mềm nội bộ"), chu("Kiosk tại quầy"), "Zalo, Messenger"]} />
          <OngNoi />
          <Tang
            loi
            ten={chu("Lõi AI Kiosk AI")}
            ds={[chu("Hiểu câu hỏi tiếng Việt"), chu("Tra trong tài liệu của bạn"), chu("Đọc chứng từ"), chu("Thao tác thay người dùng")]}
          />
          <OngNoi />
          <Tang ten={chu("Hệ thống bạn đang có")} ds={["ERP", "CRM", chu("Phần mềm kế toán"), chu("Kho tài liệu")]} />
        </KhiHien>
      </div>
    </Khoi>
  );
}
