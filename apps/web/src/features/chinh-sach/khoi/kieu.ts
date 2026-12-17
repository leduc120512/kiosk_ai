import type { KhoiChinhSach } from "@kiosk-web/shared/types";

/** Dữ liệu của một loại khối, vd KhoiKieu<"bang">. */
export type KhoiKieu<K extends KhoiChinhSach["kieu"]> = Extract<KhoiChinhSach, { kieu: K }>;

/** Cỡ chữ dùng chung trong thẻ. */
export const LOP_TEN_THE = "text-[1.0625rem] leading-snug text-ink sm:text-lg";
export const LOP_MO_TA_THE = "mt-1 leading-normal text-pretty sm:text-base";
