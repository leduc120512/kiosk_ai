/** Đổi số đo trên màn (px của trình duyệt) ra rem, để kích thước đặt bằng JS cũng co giãn theo cỡ chữ gốc. */
export const coRem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
export const raRem = (px: number) => `${px / coRem()}rem`;
