# Ảnh gốc

Bỏ ảnh gốc (png, jpg) vào đây, giữ cây thư mục như muốn có ở `public/images/`, rồi chạy:

```bash
pnpm webp
```

Script `scripts/chuyen-webp.mjs` đổi sang `.webp` (chất lượng 80, rộng tối đa 1920px) vào `public/images/`.
Trong code CHỈ tham chiếu ảnh `.webp` ở `public/images/`, không dùng png, jpg.

Ảnh cần lấy từ bản khung Kiosk AI: `logo.png`, `logo-k.png`, `nhom.jpg`.
