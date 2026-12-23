import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const DauBatBuoc = () => (
  <span aria-hidden="true" className="text-loi">
    {" *"}
  </span>
);

const CauLoi = ({ id, loi }: { id: string; loi: string }) => (
  <p id={id} role="alert" className="font-normal text-loi">
    {loi}
  </p>
);

/** Thuộc tính gắn vào ô nhập bên trong OForm. */
export interface ThuocTinhO {
  id: string;
  name: string;
  required: boolean;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
}

interface OFormProps {
  /** Tên ô khi gửi, trùng khoá trong schema. */
  ten: string;
  nhan: string;
  batBuoc?: boolean;
  loi?: string;
  className?: string;
  children: (o: ThuocTinhO) => ReactNode;
}

/** Một ô của form: nhãn (kèm dấu * nếu bắt buộc), ô nhập, câu báo lỗi ngay dưới ô. Lỗi lấy từ `useKiemForm`. */
export function OForm({ ten, nhan, batBuoc = false, loi, className, children }: OFormProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id}>
        {nhan}
        {batBuoc ? <DauBatBuoc /> : null}
      </label>
      {children({ id, name: ten, required: batBuoc, "aria-invalid": loi ? true : undefined, "aria-describedby": loi ? `${id}-loi` : undefined })}
      {loi ? <CauLoi id={`${id}-loi`} loi={loi} /> : null}
    </div>
  );
}

/** Ô đồng ý (bắt buộc) ở cuối form, câu báo lỗi nằm ngay dưới. */
export function ODongY({ loi, className, children }: { loi?: string; className?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className={cn("grid gap-1 text-txt", className)}>
      <label className="flex cursor-pointer items-start gap-2">
        <input
          name="dongY"
          type="checkbox"
          required
          aria-invalid={loi ? true : undefined}
          aria-describedby={loi ? `${id}-loi` : undefined}
          className="mt-0.5 size-4 flex-none rounded-sm accent-brand outline-offset-2 aria-invalid:outline-2 aria-invalid:outline-loi"
        />
        <span>
          {children}
          <DauBatBuoc />
        </span>
      </label>
      {loi ? <CauLoi id={`${id}-loi`} loi={loi} /> : null}
    </div>
  );
}
