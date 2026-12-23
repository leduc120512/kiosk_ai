# Ảnh gốc

Bỏ ảnh gốc (png, jpg) vào đây, giữ cây thư mục như muốn có ở `public/images/`, rồi chạy:

```bash
pnpm webp
```

Script `scripts/chuyen-webp.mjs` đổi sang `.webp` (chất lượng 80, rộng tối đa 1920px) vào `public/images/`.
Trong code CHỈ tham chiếu ảnh `.webp` ở `public/images/`, không dùng png, jpg.

Ảnh cần lấy từ bản khung Kiosk AI: `logo.png`, `logo-k.png`, `nhom.jpg`.

## Nguồn ảnh

Ảnh mới phải ghi nguồn ở đây (ảnh trong `demo/` ghi ở `demo/README.md`). Không rõ nguồn thì không dùng.

| Ảnh | Nguồn | Giấy phép |
| --- | --- | --- |
| `cuahang` | https://www.pexels.com/photo/36730431/ | Pexels, dùng thương mại, không cần ghi nguồn |
| `vanphong`, cắt ra `banner-giai-phap`, `banner-tuyen-dung` | https://www.pexels.com/photo/7653461/ (Thirdman) | Pexels, dùng thương mại, không cần ghi nguồn |
| `nhom`, cắt ra `banner-tin-tuc` | **Chưa tìm ra nguồn** (kiểm 23/12/2026) | Chưa rõ, cần thay bằng ảnh thật của công ty |
| Trong video giới thiệu (`kiosk-ai-gioi-thieu`) | Pexels: 11041517, 7654121, 8112204, 30546171 (đã che biển hiệu), 4481256, 4195501, 8459996, 8296970, 6787053, 17489150, 6457478, 7653464 (mở bằng `https://www.pexels.com/photo/<mã>/`); StockSnap: `demo/van-hanh.jpg` | Pexels; CC0 |

Giấy phép Pexels không cho ngụ ý người trong ảnh là người của công ty hay đang giới thiệu sản phẩm.
