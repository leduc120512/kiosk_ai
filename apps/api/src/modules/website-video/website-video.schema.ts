import { z } from "zod";
import { VIDEO_TOI_DA } from "@kiosk-ai/shared/utils";
import { laDuongKhoVideo } from "../website-chung/kho-video.js";
import { MOI_TRANG } from "../website-chung/truy-van.js";

export const duongVideo = z.string().max(200).refine(laDuongKhoVideo, "Đường dẫn video không hợp lệ.");

export const moTaiSchema = z.object({
  tenTep: z.string().trim().min(1).max(200),
  kichThuoc: z.number().int().positive().max(VIDEO_TOI_DA, `Video tối đa ${VIDEO_TOI_DA / 1024 / 1024} MB. Nén nhỏ lại, hoặc đưa lên YouTube rồi dán link.`),
});

export const xongSchema = z.object({ duong: duongVideo });

export const locVideoSchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(MOI_TRANG),
  offset: z.coerce.number().int().min(0).default(0),
});
