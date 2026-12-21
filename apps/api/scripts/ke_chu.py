# Kê toàn bộ chữ trên web Kiosk AI theo trang > section > ô chữ, ghi ra apps/api/data/noi-dung-web.json.
# Chạy lại khi chữ trong apps/web đổi:  pnpm --filter @kiosk-ai/api ke-chu  (hoặc python apps/api/scripts/ke_chu.py)
# Chỉ quét chữ viết thẳng trong code. Danh sách lặp (tính năng, gói giá...) và câu trả lời trợ lý
# lấy thẳng từ packages/shared lúc nạp vào MongoDB (apps/api/src/modules/website-nap-du-lieu), không ghi ở đây.
import json, os, re, sys

# Máy Windows: console mặc định không in được tiếng Việt, script dừng giữa chừng.
sys.stdout.reconfigure(encoding="utf-8")

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")).replace("\\", "/")
GOC = REPO + "/apps/web/src"
RA = REPO + "/apps/api/data/noi-dung-web.json"
APP = GOC + "/app/(site)"
VN = re.compile(r"[ăâđêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵĂÂĐÊÔƠƯÁÀẢÃẠẮẰẤẦÉÈẾỀÍÓÒỐỒỚỜÚÙỨỪÝ]")

# Tên dễ hiểu của section (component) trên web
TEN_SECTION = {
    "KhoiHero": ("Banner đầu trang", "Phần đầu tiên khách thấy: tiêu đề lớn, nút, dải chọn ngành của demo"),
    "KhoiTinhNang": ("Tính năng", "Lưới 6 thẻ tính năng ngay dưới banner"),
    "KhoiGiaiPhap": ("Xem AI làm việc (demo)", "Ba hoạt cảnh minh hoạ trợ lý, kiosk, chứng từ"),
    "KhoiCacBuoc": ("Các bước triển khai", "Ba bước có ảnh, ghim khi cuộn"),
    "KhoiBangGia": ("Bảng giá", "Ba gói dịch vụ"),
    "KhoiCauHoi": ("Câu hỏi thường gặp", "Danh sách hỏi đáp bấm để mở"),
    "KhoiLienHe": ("Form liên hệ cuối trang", "Form để lại số điện thoại, kèm kênh liên hệ"),
    "DauTrang": ("Đầu trang", "Đường dẫn và tiêu đề trang (H1)"),
    "NoiDungBanner": ("Banner đầu trang", "Ảnh nền, tiêu đề trang (H1), câu dẫn, nút"),
    "KhoiMoDau": ("Mở đầu", "Giới thiệu ngắn về Kiosk AI"),
    "KhoiCauChuyen": ("Câu chuyện", "Các tab câu chuyện hình thành"),
    "KhoiCongNghe": ("Công nghệ", "Công nghệ đang dùng"),
    "KhoiUocTinh": ("Ước tính", "Công cụ ước tính thời gian, chi phí"),
    "KhoiTinTuc": ("Bài viết liên quan", "Vài bài mới, tự lấy từ mục Bài viết"),
    "KhoiKeuGoi": ("Kêu gọi liên hệ", "Dải cuối trang với câu kêu gọi và nút"),
    "LuoiGiaiPhap": ("Danh sách giải pháp", "Lưới thẻ giải pháp, tự lấy từ mục Giải pháp"),
    "OGiaiPhap": ("Ô chọn nhanh giải pháp", "Các ô ảnh nhỏ trên banner"),
    "MucGiaiPhap": ("Từng giải pháp", "Mỗi giải pháp một khối: lợi ích, giới thiệu"),
    "DaiBuoc": ("Các bước", "Dải các bước đánh số"),
    "LuoiThe": ("Lưới thẻ", "Các thẻ có biểu tượng"),
    "HinhGiaiPhap": ("Hình minh hoạ giải pháp", "Hình động minh hoạ cách giải pháp chạy"),
    "HaiDanhSach": ("Phù hợp với, nhận được gì", "Hai cột danh sách"),
    "KhoiViDu": ("Ví dụ thực tế", "Tình huống minh hoạ theo ngành"),
    "TimBai": ("Danh sách bài viết", "Ô tìm, lọc chủ đề, thẻ bài; bài lấy từ mục Bài viết"),
    "FormNhanTin": ("Đăng ký nhận tin", "Ô nhập email nhận bản tin"),
    "CotTinTuc": ("Cột bên bài viết", "Mục lục, bài mới, nhận tin"),
    "BiaBai": ("Ảnh bìa bài", ""), "DongMeta": ("Dòng thông tin bài", "Chủ đề, ngày đăng, thời gian đọc"),
    "KhoiViSao": ("Vì sao chọn Kiosk AI", "Lý do làm việc tại Kiosk AI"),
    "TimViec": ("Danh sách vị trí", "Ô tìm, lọc, thẻ vị trí; vị trí lấy từ mục Tuyển dụng"),
    "HopUngTuyen": ("Form ứng tuyển", "Hộp nộp hồ sơ"),
    "NutUngTuyen": ("Nút ứng tuyển", ""), "NutChepLink": ("Nút chép link", ""), "NhanTuyen": ("Nhãn tuyển gấp", ""),
    "TheViTri": ("Thẻ vị trí", ""), "DsThongTin": ("Thông tin vị trí", "Lương, địa điểm, hạn nộp"),
    "DauChinhSach": ("Đầu trang chính sách", "Banner, tiêu đề, ba ý chính"),
    "KhungMucLuc": ("Mục lục", "Cột mục lục bên trái"),
    "KhoiNoiDung": ("Nội dung chính sách", "Các mục, sửa ở mục Chính sách"),
    "KhoiBaiLienQuan": ("Bài liên quan", "Cuối trang chính sách"),
    "TabKetQua": ("Kết quả tìm kiếm", "Các tab kết quả"),
}
# Section lấy nội dung từ mục khác của quản trị: chỉ hiện link
MUC_KHAC = {"LuoiGiaiPhap": "giai-phap", "MucGiaiPhap": "giai-phap", "OGiaiPhap": "giai-phap", "TimBai": "bai-viet", "KhoiTinTuc": "bai-viet",
            "TimViec": "tuyen-dung", "KhoiNoiDung": "chinh-sach", "TheViTri": "tuyen-dung"}
# Danh sách lặp lấy từ data
DS_DATA = {"KhoiHero": ("nganhNghe", ["ten"]), "KhoiTinhNang": ("tinhNang", ["tieuDe", "moTa", "chiTiet"]),
           "KhoiCacBuoc": ("buocTrienKhai", ["tieuDe", "moTa", "moTaAnh"]), "KhoiBangGia": ("goiDichVu", ["ten", "gia", "ghiChuGia", "moTa", "nutBam", "quyenLoi"]),
           "KhoiCauHoi": ("cauHoi", ["hoi", "dap"])}
NHAN_TRUONG = {"tieuDe": "Tiêu đề", "moTa": "Mô tả", "chiTiet": "Câu hiện khi rê chuột", "ten": "Tên", "gia": "Giá", "ghiChuGia": "Ghi chú giá",
               "nutBam": "Chữ trên nút", "quyenLoi": "Quyền lợi (mỗi dòng một ý)", "hoi": "Câu hỏi", "dap": "Câu trả lời", "moTaAnh": "Mô tả ảnh (alt)"}
NHAN = {"TieuDeTrang": "Tiêu đề trang (H1)", "TieuDeKhoi": "Tiêu đề section (H2)", "h1": "Tiêu đề trang (H1)", "h2": "Tiêu đề section (H2)", "h3": "Tiêu đề thẻ (H3)", "h4": "Tiêu đề nhỏ", "p": "Đoạn văn", "li": "Dòng danh sách",
        "button": "Chữ trên nút", "NutBam": "Chữ trên nút", "NutLienKet": "Chữ trên nút", "Link": "Chữ trên link", "a": "Chữ trên link",
        "label": "Nhãn ô nhập", "small": "Chú thích nhỏ", "strong": "Chữ đậm", "span": "Chữ", "th": "Tiêu đề cột", "td": "Ô bảng", "option": "Lựa chọn",
        "legend": "Nhãn nhóm", "figcaption": "Chú thích ảnh", "dt": "Nhãn", "dd": "Giá trị", "div": "Chữ trên trang", "b": "Chữ đậm", "em": "Chữ nghiêng",
        "placeholder": "Chữ gợi ý trong ô nhập", "aria-label": "Đọc cho người khiếm thị", "title": "Chữ hiện khi rê chuột", "alt": "Mô tả ảnh (alt)",
        "tieuDe": "Tiêu đề", "moTa": "Mô tả", "nhan": "Nhãn", "chuNoi": "Phần chữ tô màu", "cauDan": "Câu dẫn", "loi": "Câu báo lỗi",
        "hoi": "Câu hỏi", "dap": "Câu trả lời", "nguon": "Nguồn trích", "ten": "Tên", "nhanKhoi": "Nhãn nhỏ trên tiêu đề", "tieuDeTruoc": "Tiêu đề (phần trước)",
        "tieuDeNhan": "Tiêu đề (phần tô màu)", "tieuDeSau": "Tiêu đề (phần sau)", "moTaAnh": "Mô tả ảnh (alt)", "tenPhanMem": "Tên phần mềm", "traLoi": "Câu trả lời",
        "cauHoi": "Câu hỏi", "goiY": "Câu gợi ý", "noiDung": "Nội dung", "chu": "Chữ", "nut": "Chữ trên nút", "nutBam": "Chữ trên nút", "ghiChu": "Ghi chú", "doan": "Đoạn văn"}


def nhan_cua(k):
    return NHAN.get(k, "Chữ (" + k + ")")


def don(t):
    t = re.sub(r"<span[^>]*text-brand[^>]*>(.*?)</span>", r"**\1**", t, flags=re.S)
    t = re.sub(r"<br\s*/?>", " ", t)
    t = re.sub(r"<[^>]+>", "", t)
    t = re.sub(r"\{\s*\"\s*\"\s*\}", " ", t)
    t = re.sub(r"\{[^{}]*\}", "{…}", t)
    return re.sub(r"\s+", " ", t).strip()


def bo_chu_thich(s):
    """Xoá chú thích nhưng giữ nguyên độ dài, số dòng (vị trí còn khớp tệp gốc)."""
    trang = lambda m: re.sub(r"[^\n]", " ", m.group(0))
    s = re.sub(r"\{/\*.*?\*/\}", trang, s, flags=re.S)
    s = re.sub(r"/\*.*?\*/", trang, s, flags=re.S)
    return re.sub(r"(?<![:\"'`])//[^\n]*", trang, s)


# Chuỗi viết thẳng làm đối số đầu của chu(...) / chuNoi(...): "..." , '...' hoặc `...` không có ${}.
GOI_CHU = re.compile(r"\bchu(?:Noi)?\(\s*(\"(?:[^\"\\\n]|\\.)*\"|'(?:[^'\\\n]|\\.)*'|`[^`$]*`)")


def giai_chuoi(lit):
    """Chuỗi JS viết thẳng ra chữ (xử lý \\n, \\", \\u00a0...)."""
    q, than = lit[0], lit[1:-1]
    if q == "`":
        return than
    if q == "'":
        than = than.replace("\\'", "'").replace('"', '\\"')
    try:
        return json.loads('"' + than + '"')
    except ValueError:
        return than


def khoa_chu(t):
    """Giống khoaChu() trong packages/shared/src/utils/chu-chay.ts: {tên} thành {…}, gộp khoảng trắng."""
    return re.sub(r"\s+", " ", re.sub(r"\{[^{}]*\}", "{…}", t)).strip()


def nhan_tai(s, vt):
    """Nhãn dễ hiểu của ô chữ theo chỗ gọi: thuộc tính (placeholder=, alt=), khoá đối tượng (tieuDe:), hoặc thẻ bao quanh."""
    truoc = s[max(0, vt - 300):vt]
    m = re.search(r"([\w-]+)=\{\s*(?:[^{}]*\?\s*)?(?:[^{}]*:\s*)?$", truoc)
    if m and m.group(1) not in ("className", "key", "onClick"):
        return nhan_cua(m.group(1))
    m = re.search(r"(\w+)\??:\s*$", truoc)
    if m:
        return nhan_cua(m.group(1))
    the = re.findall(r"<([A-Za-z]\w*)", truoc)
    if the:
        return nhan_cua(the[-1]) if the[-1] in NHAN else "Chữ trên trang"
    return "Chữ trên trang"


def chu_trong_tep(p):
    """Các ô chữ [{nhan, chu, dong}] của một tệp: mọi chuỗi bọc chu()/chuNoi(), theo thứ tự trong tệp, bỏ trùng."""
    s0 = open(p, encoding="utf-8").read()
    s = bo_chu_thich(s0)
    # SEO của page kê riêng ở section "SEO của trang".
    s = re.sub(r"taoMetadata\(\{.*?\}\)", lambda m: re.sub(r"[^\n]", " ", m.group(0)), s, flags=re.S)
    out, thay = [], set()
    for m in GOI_CHU.finditer(s):
        chu = khoa_chu(giai_chuoi(m.group(1)))
        if not chu or chu in thay:
            continue
        thay.add(chu)
        out.append({"nhan": nhan_tai(s, m.start()), "chu": chu, "dong": s0[:m.start()].count("\n") + 1})
    return out


def tim_tep(ten, tu):
    """Tìm tệp của component theo import trong tệp `tu`."""
    s = open(tu, encoding="utf-8").read()
    m = re.search(r"import\s*\{[^}]*\b" + ten + r"\b[^}]*\}\s*from\s*\"([^\"]+)\"", s) or re.search(r"import\s+" + ten + r"\s+from\s*\"([^\"]+)\"", s)
    if not m:
        return None
    duong = m.group(1)
    if duong.startswith("@/"):
        base = GOC + "/" + duong[2:]
    elif duong.startswith("."):
        base = os.path.normpath(os.path.join(os.path.dirname(tu), duong)).replace("\\", "/")
    else:
        return None
    for d in (".tsx", ".ts", "/index.tsx", "/index.ts"):
        if os.path.exists(base + d):
            return base + d
    return None


def tep_con(tep, da):
    """Tệp con (features, components/layout) của một component, đệ quy."""
    out = []
    s = open(tep, encoding="utf-8").read()
    for m in re.finditer(r"(?:from\s*|import\(\s*)\"((?:@/features|\.)[^\"]*)\"", s):
        duong = m.group(1)
        base = GOC + "/" + duong[2:] if duong.startswith("@/") else os.path.normpath(os.path.join(os.path.dirname(tep), duong)).replace("\\", "/")
        for d in (".tsx", ".ts", "/index.tsx", "/index.ts"):
            if os.path.exists(base + d):
                f = base + d
                if f not in da and "/lib/" not in f:
                    da.add(f); out.append(f); out += tep_con(f, da)
                break
    return out


def tuong_doi(p):
    return p.replace(GOC + "/", "").replace("\\", "/")


DA_LAY = set()  # tệp đã thuộc một section: không lặp ở section sau


def ke_trang(tep_trang, ten_trang, url):
    s = bo_chu_thich(open(tep_trang, encoding="utf-8").read())
    seo = []
    m = re.search(r"taoMetadata\(\{(.*?)\}\)", s, flags=re.S)
    if m:
        for k, v in re.findall(r"(tieuDe|moTa):\s*chu\(\s*(\"(?:[^\"\\]|\\.)*\")", m.group(1)):
            seo.append({"nhan": "Tiêu đề trên Google" if k == "tieuDe" else "Mô tả trên Google", "chu": khoa_chu(giai_chuoi(v)), "dong": 0, "tep": tuong_doi(tep_trang)})
    s = open(tep_trang, encoding="utf-8").read()  # vị trí thẻ theo tệp gốc, khớp số dòng của chu_trong_tep
    s = re.sub(r"\{/\*.*?\*/\}", lambda m: re.sub(r"[^\n]", " ", m.group(0)), s, flags=re.S)
    than = s[s.find("return ("):] if "return (" in s else s
    sections, cho = [], []
    tat_ca = chu_trong_tep(tep_trang)
    # Ghép chữ trong page.tsx vào section đứng ngay sau nó
    def cuoi_the(vt):
        sau, d, i = 0, 0, vt
        while i < len(than):
            c = than[i]
            if c == "{": d += 1
            elif c == "}": d -= 1
            elif c == ">" and d == 0: return i
            i += 1
        return vt
    vi_tri_tag = [(cuoi_the(m.start()), m.group(1)) for m in re.finditer(r"<([A-Z]\w+)", than) if m.group(1) in TEN_SECTION]
    goc_than = s.find(than)
    dong_tag = [(s[:goc_than + vt].count("\n") + 1, ten) for vt, ten in vi_tri_tag]
    thu_tu = []
    for d, ten in dong_tag:
        if ten not in [t for _, t in thu_tu]:
            thu_tu.append((d, ten))
    for i, (d, ten) in enumerate(thu_tu):
        truoc = thu_tu[i - 1][0] if i else 0
        chu_trang = [c for c in tat_ca if truoc < c["dong"] <= d] if True else []
        if i == len(thu_tu) - 1:
            chu_trang += [c for c in tat_ca if c["dong"] > d]
        tep = tim_tep(ten, tep_trang)
        truong = [dict(c, tep=tuong_doi(tep_trang)) for c in chu_trang]
        tep_ds = []
        if tep and tep not in DA_LAY:
            DA_LAY.add(tep)
            for f in [tep] + tep_con(tep, DA_LAY):
                tep_ds.append(tuong_doi(f))
                truong += [dict(c, tep=tuong_doi(f)) for c in chu_trong_tep(f)]
        ten_vn, mo = TEN_SECTION.get(ten, (ten, ""))
        sec = {"id": ten, "ten": ten_vn, "mo": mo, "tep": tep_ds or ([tuong_doi(tep)] if tep else []), "truong": truong}
        if ten in MUC_KHAC:
            sec["muc"] = MUC_KHAC[ten]
        if ten in DS_DATA and "trang-chu" in url_id(url):
            k, cot = DS_DATA[ten]
            sec["ds"] = {"nguon": k, "cot": [{"k": c, "nhan": NHAN_TRUONG[c]} for c in cot]}
        if sec["truong"] or sec.get("ds") or sec.get("muc"):
            sections.append(sec)
    if seo:
        sections.insert(0, {"id": "seo", "ten": "SEO của trang", "mo": "Không hiện trên trang: tiêu đề và mô tả khi trang hiện trên Google, khi chia sẻ link", "tep": [tuong_doi(tep_trang)], "truong": seo})
    return {"id": url_id(url), "ten": ten_trang, "url": url, "section": sections}


def url_id(url):
    return {"/": "trang-chu", "/[chinh-sach]": "chinh-sach-khung"}.get(url, url.strip("/").replace("/[slug]", "-chi-tiet").replace("/", "-") or "trang-chu")


TRANG = [
    ("/page.tsx", "Trang chủ", "/"),
    ("/ve-chung-toi/page.tsx", "Giới thiệu", "/ve-chung-toi"),
    ("/giai-phap/page.tsx", "Giải pháp dịch vụ", "/giai-phap"),
    ("/giai-phap/[slug]/page.tsx", "Trang chi tiết giải pháp", "/giai-phap/[slug]"),
    ("/tin-tuc/page.tsx", "Tin tức", "/tin-tuc"),
    ("/tin-tuc/[slug]/page.tsx", "Trang bài viết", "/tin-tuc/[slug]"),
    ("/tuyen-dung/page.tsx", "Tuyển dụng", "/tuyen-dung"),
    ("/tuyen-dung/[slug]/page.tsx", "Trang chi tiết vị trí", "/tuyen-dung/[slug]"),
    ("/tim-kiem/page.tsx", "Tìm kiếm", "/tim-kiem"),
    ("/[chinhSach]/page.tsx", "Trang chính sách (khung chung)", "/[chinh-sach]"),
]
ds_trang = [ke_trang(APP + p, t, u) for p, t, u in TRANG]

# Phần chung toàn web: các tệp chưa thuộc trang nào
CHUNG = [
    ("header", "Thanh menu trên cùng", "Logo, menu, ô tìm kiếm, nút Liên hệ; menu trên điện thoại", ["components/layout/Header.tsx", "components/layout/HeaderNut.tsx", "components/layout/MenuNgang.tsx", "components/layout/BangMenu.tsx", "components/layout/MenuMobile.tsx", "components/layout/ThanhTimKiem.tsx", "components/layout/LinkMenu.tsx", "lib/menu.ts", "features/search/goi-y.ts"]),
    ("footer", "Chân trang", "Giới thiệu ngắn, liên hệ, chính sách, mạng xã hội", ["components/layout/Footer.tsx", "components/layout/LienKetFooter.tsx", "components/layout/kenh-lien-he.tsx"]),
    ("nut-noi", "Nút nổi góc màn hình", "Zalo, Messenger, gọi điện, mở trợ lý", ["components/layout/CtaNoi.tsx"]),
    ("popup-lien-he", "Popup liên hệ", "Hộp để lại thông tin khi bấm Liên hệ", ["features/contact/HopLienHe.tsx", "features/contact/FormLienHe.tsx", "features/contact/ChonNhuCau.tsx"]),
    ("dang-nhap", "Hộp đăng nhập", "", ["features/auth/HopDangNhap.tsx"]),
    ("tro-ly", "Khung trợ lý AI", "Lời chào, câu gợi ý, form để lại số trong khung chat (chữ trả lời ở mục riêng bên dưới)", ["features/assistant/KhungTroLy.tsx", "features/assistant/NoiDungTroLy.tsx", "features/assistant/FormSoDienThoai.tsx", "features/assistant/hang-so.ts"]),
    ("video", "Hộp phát video", "", ["features/video/HopVideo.tsx", "features/video/KhungPhat.tsx", "features/video/NutVideo.tsx", "features/video/OPhat.tsx"]),
    ("chu-chung", "Chữ dùng chung", "Đường dẫn, phân trang, hộp thoại, thông báo", ["components/ui/DuongDan.tsx", "components/ui/PhanTrang.tsx", "components/ui/HopThoai.tsx", "components/ui/DaiBuoc.tsx", "components/ui/ThongBao.tsx", "app/(site)/layout.tsx", "features/policies/NutChep.tsx", "features/policies/NutIn.tsx"]),
    ("loi", "Trang lỗi", "Trang không tìm thấy (404) và trang lỗi", ["app/not-found.tsx", "app/error.tsx"]),
]
sec_chung = []
for id_, ten, mo, teps in CHUNG:
    truong = []
    for t in teps:
        f = GOC + "/" + t
        if os.path.exists(f):
            truong += [dict(c, tep=t) for c in chu_trong_tep(f)]
    if truong:
        sec_chung.append({"id": id_, "ten": ten, "mo": mo, "tep": teps, "truong": truong})
ds_trang.insert(0, {"id": "chung", "ten": "Toàn web (menu, chân trang, popup...)", "url": "", "section": sec_chung})

# Kịch bản demo theo ngành dài (hàng trăm câu): tách thành section riêng ngay sau section chứa nó
for t in ds_trang:
    moi = []
    for sec in t["section"]:
        moi.append(sec)
        kb = [f for f in sec["truong"] if f["tep"].endswith("kich-ban-demo.ts")]
        if kb:
            sec["truong"] = [f for f in sec["truong"] if not f["tep"].endswith("kich-ban-demo.ts")]
            moi.append({"id": "kich-ban-demo", "ten": "Kịch bản demo theo ngành", "mo": "Câu hỏi, câu trả lời mẫu chạy trong demo của banner, theo từng ngành", "tep": ["features/home/demo/kich-ban-demo.ts"], "truong": kb})
    t["section"] = moi

out = {"trang": ds_trang}
tong = sum(len(s["truong"]) for t in ds_trang for s in t["section"])
json.dump(out, open(RA, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for t in ds_trang:
    print(t["ten"], "|", " / ".join("%s(%d%s)" % (s["ten"], len(s["truong"]), "+ds" if s.get("ds") else "") for s in t["section"]))
print("Tổng ô chữ:", tong)
