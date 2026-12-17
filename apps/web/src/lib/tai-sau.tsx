"use client";

import { useEffect, useState, type ComponentType } from "react";

/**
 * Component tách khỏi JS lúc vào trang, dùng cho popup. Trả về `tai` (gọi trước khi sắp cần) và `TaiSau` (đặt vào trang).
 * Đã tải sẵn thì hiện ngay trong lần vẽ đầu. KHÔNG dùng next/dynamic cho việc này: nó dựa vào Suspense, React giữ khung chờ
 * ít nhất 300ms trước khi đổi sang nội dung, nên code có sẵn rồi mà bấm vẫn phải đợi.
 */
export function taiSau<P extends object>(nhap: () => Promise<ComponentType<P>>, KhungCho?: ComponentType) {
  let co: ComponentType<P> | null = null;
  let dangTai: Promise<ComponentType<P>> | null = null;

  const tai = () =>
    (dangTai ??= nhap().then(
      (c) => (co = c),
      (loi: unknown) => {
        // Rớt mạng: lần sau gọi lại thì tải lại.
        dangTai = null;
        throw loi;
      },
    ));

  function TaiSau(props: P) {
    const [C, datC] = useState<ComponentType<P> | null>(() => co);
    const [loi, datLoi] = useState<unknown>(null);
    useEffect(() => {
      if (C) return;
      let conDung = true;
      tai().then(
        (c) => conDung && datC(() => c),
        (l: unknown) => conDung && datLoi(l),
      );
      return () => {
        conDung = false;
      };
    }, [C]);
    if (loi) throw loi;
    if (C) return <C {...props} />;
    return KhungCho ? <KhungCho /> : null;
  }

  return { tai, TaiSau };
}
