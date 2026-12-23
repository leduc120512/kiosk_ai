/**
 * Nhận ra người dùng đang Ctrl + zoom trang, để bố cục desktop đứng yên thay vì phình chữ rồi nhảy sang mobile.
 *
 * Zoom 200% làm bề rộng trang còn một nửa, CSS không phân biệt được với một màn nhỏ thật. Đoạn mã này so cửa sổ
 * (không đổi khi zoom) với phần trang, rồi ghi lên <html>:
 *   data-phong   có mặt khi đang zoom to trên máy tính có chuột, cửa sổ thật rộng từ 1024px, và phần trang còn
 *                từ 448px. Màn 1920: zoom 400% vẫn còn, 500% thì hết nên trang thành mobile.
 *                Giá trị "ngang" khi zoom dưới 300% và cửa sổ thật rộng từ 1216px: header giữ menu ngang (chủ site chốt 23/12/2026).
 *   --phong      mức zoom, vd 1.5.
 * globals.css dùng hai giá trị này ở cỡ chữ gốc và ở tiền tố `sm:`, `lg:`, `ngang:`.
 *
 * Mức zoom là mức lớn nhất trong danh sách của trình duyệt mà cả bề rộng, bề cao và độ nét màn (devicePixelRatio)
 * đều khớp: thanh bên của Edge hay DevTools mở cạnh trang chỉ làm hẹp bề rộng nên không bị nhận nhầm là zoom.
 * Firefox không cho biết mức zoom: coi như không zoom, trang chạy như màn nhỏ bình thường.
 *
 * Chạy trong <head> trước khi vẽ nên không nháy. Viết bằng JS thuần vì chèn thẳng vào HTML.
 */
export const MA_THU_PHONG = `(function(){
var g=document.documentElement,chuot=matchMedia("(hover:hover) and (pointer:fine)"),cu="";
var MUC=[5,4,3,2.5,2,1.75,1.5,1.25,1.1],MAN=[1,1.25,1.5,1.75,2,2.25,2.5,3];
function muc(){
if(!chuot.matches||innerWidth<448||!innerHeight)return 1;
var r=Math.min(outerWidth/innerWidth,outerHeight/innerHeight)+.04,d=devicePixelRatio;
for(var i=0;i<MUC.length;i++){var z=MUC[i];if(z<=r&&MAN.some(function(m){return Math.abs(d/z-m)<.02}))return innerWidth*z>=1024?z:1}
return 1}
function dat(){var z=muc(),k=z<3&&innerWidth*z>=1216?"ngang":"",m=z>1?z+k:"";if(m===cu)return;cu=m;
if(z>1){g.setAttribute("data-phong",k);g.style.setProperty("--phong",z)}else{g.removeAttribute("data-phong");g.style.removeProperty("--phong")}}
dat();addEventListener("resize",dat)})()`;
