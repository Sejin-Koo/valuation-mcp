// 공시가 없는 회사를 '오류'가 아니라 이유를 가린 '조회 결과 없음'으로 돌려주는지 — 외부 호출 없음. 실행: npx tsx test/no-report.ts
import { noAuditReportText } from "../lib/audit-fin.js";
import { DartError } from "../lib/dart.js";
import { fail as toResult } from "../lib/common.js";
let ng = 0; const ok = (c: boolean, m: string) => { if (!c) ng++; console.log(`${c ? "  OK" : "  NG"}  ${m}`); };
const t = (p: { periodic: string | null; audit: string | null; any: string | null }) => noAuditReportText(null, "00000000", "20261228", p);
const none = t({ periodic: null, audit: null, any: null });
ok(/공시가 한 건도 없습니다/.test(none) && !/쓰십시오\.$/.test(none) && /2024-01-01~2026-12-28/.test(none), "공시 0건: 다른 재무 도구를 권하지 않고 조회 구간을 밝힘");
ok(/dart_ebitda_inputs·valuation_get_data 를 쓰십시오/.test(t({ periodic: "사업보고서 (2025.12)(20260320 접수)", audit: null, any: "x" })), "정기보고서 회사: 맞는 도구 안내");
ok(/valuation_date 를 그 접수일로/.test(t({ periodic: null, audit: "감사보고서 (2020.12)(20210401 접수)", any: "x" })), "예전 감사보고서만 있음: 그 시점 안내");
ok(/다른 공시만/.test(t({ periodic: null, audit: null, any: "임원 보고(20250101 접수)" })), "다른 공시만 있음");
const r = toResult(new DartError(none, "NO_REPORT")) as any;
ok(!r.isError && r.structuredContent.found === false && r.content[0].text.startsWith("조회 결과 없음"), "NO_REPORT 는 오류 표시 없음");
ok(/^조회 결과 없음 — /.test((toResult(new DartError("20261228 까지 접수된 정기보고서가 없습니다.", "NO_REPORT")) as any).content[0].text), "다른 도구의 NO_REPORT 도 같은 형식");
ok((toResult(new DartError("DART 공시목록 HTTP 500")) as any).isError === true, "실제 조회 실패는 그대로 오류");
console.log(ng ? `실패 ${ng}` : "통과"); process.exit(ng ? 1 : 0);
