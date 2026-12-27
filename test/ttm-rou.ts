// 사용권자산 상각이 일부 기간에만 잡힌 TTM — 숫자는 LG생활건강·DMS 실측(2026-12-28)
import assert from "node:assert/strict";
import { checkRouAcrossParts as c } from "../lib/ebitda.js";
const P = (label: string, v: number | null, treatment = "포함") => ({ label, components: [{ item: "감가상각비(현금흐름표 조정)", value: 1, treatment: "기준" }, ...(v === null ? [] : [{ item: "사용권자산 상각", value: v, treatment }])] });
let r = c([P("직전 사업연도", 57145000000), P("당기 누적", 38929000000), P("전년 동기 누적", null)]);
assert.equal(r.exclUsable, false); assert.match(r.warning!, /합계는 맞습니다.*전년 동기 누적/);
r = c([P("직전 사업연도", 517413000, "별도 가산"), P("당기 누적", null), P("전년 동기 누적", null)]);
assert.equal(r.exclUsable, true); assert.match(r.warning!, /직전 사업연도\(517,413,000\)에서만/);
r = c([P("직전 사업연도", 5, "별도 가산"), P("당기 누적", 4, "별도 가산"), P("전년 동기 누적", null)]); assert.match(r.warning!, /치우칩니다/);
r = c([P("직전 사업연도", 57, "포함"), P("당기 누적", null), P("전년 동기 누적", null)]); assert.equal(r.exclUsable, false); assert.doesNotMatch(r.warning!, /그대로 들어/);
for (const ok of [[P("a", 1), P("b", 1), P("c", 1)], [P("a", null), P("b", null), P("c", null)], [P("a", 1)]]) assert.deepEqual(c(ok), { exclUsable: true, warning: null });
console.log("통과");
