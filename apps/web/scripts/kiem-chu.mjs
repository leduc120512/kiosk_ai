// Tìm chữ tiếng Việt còn viết thẳng trong code web (chưa bọc chu()/chuNoi(), nên quản trị không sửa được).
// Chạy: node apps/web/scripts/kiem-chu.mjs [tệp hoặc thư mục ...]   (bỏ trống: cả apps/web/src)
// Mỗi dòng in ra: tệp:dòng  chữ. Không còn dòng nào là xong. Xem docs/CHU-WEB.md.
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
const VN = /[ăâđêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵĂÂĐÊÔƠƯÁÀẢÃẠẮẰẤẦÉÈẾỀÍÓÒỐỒỚỜÚÙỨỪÝ]/;
/** Thuộc tính JSX không phải chữ hiện ra. */
const BO_THUOC_TINH = new Set(["className", "href", "id", "key", "name", "type", "src", "rel", "target", "lang", "htmlFor", "role"]);
/** Tệp không chứa chữ giao diện. */
const BO_TEP = [/[\\/]lib[\\/]chu\.tsx$/, /[\\/]api[\\/]/];

function dsTep(p) {
  const st = statSync(p);
  if (st.isFile()) return /\.(tsx?|mts)$/.test(p) ? [p] : [];
  return readdirSync(p).flatMap((f) => dsTep(path.join(p, f)));
}

/** Nút nằm (trực tiếp hay lồng) trong đối số của chu(...)/chuNoi(...). */
function trongChu(n) {
  for (let p = n.parent; p; p = p.parent) {
    if (ts.isCallExpression(p) && ts.isIdentifier(p.expression) && (p.expression.text === "chu" || p.expression.text === "chuNoi")) return true;
    if (ts.isFunctionLike(p) || ts.isSourceFile(p)) return false;
  }
  return false;
}

function boQua(n) {
  const p = n.parent;
  if (!p) return false;
  if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p)) return true;
  if (ts.isJsxAttribute(p) && BO_THUOC_TINH.has(p.name.getText())) return true;
  // So sánh, khoá đối tượng, khoá switch: không phải chữ hiện ra.
  if (ts.isPropertyAssignment(p) && p.name === n) return true;
  if (ts.isCaseClause(p)) return true;
  if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) return true;
  if (ts.isLiteralTypeNode(p)) return true;
  // Lỗi cho người dựng web (new Error("...") lúc build): không hiện cho khách.
  if (ts.isNewExpression(p) && ts.isIdentifier(p.expression) && p.expression.text === "Error") return true;
  return false;
}

const thamSo = process.argv.slice(2);
const tep = (thamSo.length ? thamSo.map((t) => path.resolve(t)) : [GOC]).flatMap(dsTep).filter((f) => !BO_TEP.some((r) => r.test(f)));
let dem = 0;
for (const f of tep) {
  const src = ts.createSourceFile(f, readFileSync(f, "utf8"), ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const tham = (n) => {
    const laChu = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n) || ts.isJsxText(n);
    if (laChu) {
      const chu = n.getText().trim();
      if (VN.test(chu) && !trongChu(n) && !boQua(n)) {
        const dong = src.getLineAndCharacterOfPosition(n.getStart()).line + 1;
        console.log(`${path.relative(process.cwd(), f)}:${dong}  ${chu.replace(/\s+/g, " ").slice(0, 110)}`);
        dem++;
      }
    }
    ts.forEachChild(n, tham);
  };
  tham(src);
}
console.error(`${dem} chữ chưa bọc chu()/chuNoi()`);
