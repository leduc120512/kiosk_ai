"use client";

import { useState } from "react";

interface Cot {
  khoa: string;
  nhan: string;
  n: number;
}

/** Vạch chia trục: từ 0, bước nguyên tròn số (1, 2, 5 x 10^k), vừa đủ phủ giá trị lớn nhất, ít nhất tới 5. */
function vachTruc(lon: number): number[] {
  const tran = Math.max(lon, 5);
  const tho = tran / 5;
  const mu = 10 ** Math.floor(Math.log10(tho));
  const buoc = [1, 2, 5, 10].map((x) => x * mu).find((x) => x >= tho) ?? tho;
  const ds: number[] = [];
  for (let v = 0; v <= tran + buoc * 0.001; v += buoc) ds.push(v);
  if (ds[ds.length - 1]! < tran) ds.push(ds[ds.length - 1]! + buoc);
  return ds;
}

/**
 * Biểu đồ cột một chuỗi (số theo ngày). Cột mảnh, đầu bo, mép đáy vuông, lưới mảnh;
 * hình co theo bề ngang khung, còn chữ trên trục đặt ngoài hình bằng rem nên màn nào cũng đọc được;
 * rê chuột hoặc chạm vào cột hiện số; bảng ẩn cho trình đọc màn hình.
 */
export function BieuDoCot({ ds, donVi, moTa }: { ds: Cot[]; donVi: string; moTa: string }) {
  const [chon, datChon] = useState<number | null>(null);
  const R = 640;
  const C = 240;
  const trai = 28;
  const duoi = 22;
  const tren = 8;
  const NHAN_TRUC = "pointer-events-none absolute text-[0.6875rem] leading-none whitespace-nowrap text-ink-3 tabular-nums";
  const ngang = (x: number) => `${(x / R) * 100}%`;
  const vach = vachTruc(Math.max(0, ...ds.map((x) => x.n)));
  const tran = vach[vach.length - 1] ?? 1;
  const rongO = (R - trai) / ds.length;
  const rongCot = Math.min(24, rongO - 2);
  const caoVe = C - duoi - tren;
  const y = (v: number) => tren + caoVe - (v / tran) * caoVe;
  const buocNhan = Math.ceil(ds.length / 8);
  const dang = chon !== null ? ds[chon] : undefined;
  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${R} ${C}`} className="h-auto w-full" role="img" aria-label={moTa} onMouseLeave={() => datChon(null)}>
        {vach.map((v) => (
          <line key={v} x1={trai} x2={R} y1={y(v)} y2={y(v)} className="stroke-line" strokeWidth={1} />
        ))}
        {ds.map((c, i) => {
          const x = trai + i * rongO + (rongO - rongCot) / 2;
          const h = Math.max(0, y(0) - y(c.n));
          const r = Math.min(4, h, rongCot / 2);
          const dinh = y(c.n);
          const day = y(0);
          return (
            <g key={c.khoa}>
              {h > 0 ? (
                <path
                  d={`M${x},${day} V${dinh + r} Q${x},${dinh} ${x + r},${dinh} H${x + rongCot - r} Q${x + rongCot},${dinh} ${x + rongCot},${dinh + r} V${day} Z`}
                  className={chon === null || chon === i ? "fill-brand" : "fill-brand/35"}
                />
              ) : null}
              {/* Vùng bắt chuột rộng cả ô, cao cả khung: dễ trỏ hơn cột mảnh. */}
              <rect x={trai + i * rongO} y={tren} width={rongO} height={caoVe} fill="transparent" onMouseEnter={() => datChon(i)} onClick={() => datChon(i)} />
            </g>
          );
        })}
      </svg>
      <div aria-hidden="true">
        {vach.map((v) => (
          <span key={v} className={`${NHAN_TRUC} -translate-y-1/2`} style={{ right: ngang(R - trai + 6), top: `${(y(v) / C) * 100}%` }}>
            {v}
          </span>
        ))}
        {ds.map((c, i) => {
          if ((ds.length - 1 - i) % buocNhan !== 0) return null;
          const giua = trai + i * rongO + rongO / 2;
          const cuoi = i === ds.length - 1;
          return (
            <span key={c.khoa} className={`${NHAN_TRUC} bottom-0 ${cuoi ? "" : "-translate-x-1/2"}`} style={cuoi ? { right: 0 } : { left: ngang(giua) }}>
              {c.nhan}
            </span>
          );
        })}
      </div>
      {dang ? (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-the px-2.5 py-1.5 text-xs whitespace-nowrap shadow-the-noi"
          style={{ left: ngang(trai + (chon ?? 0) * rongO + rongO / 2) }}
        >
          <p className="text-ink-3">Ngày {dang.nhan}</p>
          <p className="font-semibold text-ink tabular-nums">
            {dang.n} {donVi}
          </p>
        </div>
      ) : null}
      <table className="sr-only">
        <caption>{moTa}</caption>
        <thead>
          <tr>
            <th scope="col">Ngày</th>
            <th scope="col">Số {donVi}</th>
          </tr>
        </thead>
        <tbody>
          {ds.map((c) => (
            <tr key={c.khoa}>
              <td>{c.nhan}</td>
              <td>{c.n}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
