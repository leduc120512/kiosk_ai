"use client";

import { useSyncExternalStore } from "react";
import { BieuTuong } from "@/components/layout/bieu-tuong";

/*
 * Báo nổi ở góc màn hình: kết quả của một thao tác ("Đã khoá tài khoản."). Nằm ở khung nên chuyển trang, đóng hộp thoại
 * vẫn còn. Câu báo xong tự tắt; câu báo lỗi giữ tới khi bấm đóng.
 */
interface Bao {
  id: number;
  chu: string;
  loi: boolean;
}

const TRONG: Bao[] = [];
let ds: Bao[] = TRONG;
let so = 0;
const nghe = new Set<() => void>();
const doi = (moi: Bao[]) => {
  ds = moi;
  nghe.forEach((f) => f());
};
const tat = (id: number) => doi(ds.filter((b) => b.id !== id));

export function baoNoi(chu: string, loi = false) {
  const id = ++so;
  // Giữ tối đa 3 câu, câu trùng thì thay câu cũ.
  doi([...ds.filter((b) => b.chu !== chu), { id, chu, loi }].slice(-3));
  if (!loi) window.setTimeout(() => tat(id), 4500);
}

const theoDoi = (f: () => void) => {
  nghe.add(f);
  return () => void nghe.delete(f);
};

export function KhungBaoNoi() {
  const hien = useSyncExternalStore(
    theoDoi,
    () => ds,
    () => TRONG,
  );
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end">
      {hien.map((b) => (
        <div key={b.id} className="hien-dan pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl bg-the px-4 py-3 text-sm text-ink shadow-the-noi ring-1 ring-line sm:w-auto">
          <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${b.loi ? "bg-loi-nhat text-loi" : "bg-ok-nhat text-ok"}`}>
            <BieuTuong ten={b.loi ? "x" : "tich"} className="h-3 w-3" />
          </span>
          <span className="min-w-0 flex-1 break-words">{b.chu}</span>
          <button type="button" onClick={() => tat(b.id)} aria-label="Đóng thông báo" className="-mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-3 transition hover:bg-soft hover:text-ink">
            <BieuTuong ten="x" className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
