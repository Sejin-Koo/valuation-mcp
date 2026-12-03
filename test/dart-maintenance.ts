// OpenDART 점검(status 800)을 재시도 안내·'없다' 문구 대신 점검 중으로 알리는지 — 외부 호출 없음. 실행: npx tsx test/dart-maintenance.ts
import { isDartMaintenance, DartError, DART_MAINTENANCE_MSG } from "../lib/dart.js";
let fail = 0; const ok = (c: boolean, m: string) => { if (!c) fail++; console.log(`${c ? "  OK" : "  NG"}  ${m}`); };
const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><result><status>800</status><message>시스템 점검으로 인한 서비스가 중지 중입니다.</message></result>`;
ok(isDartMaintenance(xml) && isDartMaintenance("800"), "XML·JSON 점검 응답 인식");
ok(!isDartMaintenance("013") && !isDartMaintenance("000") && !isDartMaintenance(`<status>014</status>`), "다른 상태는 점검으로 보지 않음");
// 실제 코드가 만드는 세 가지 오류 모양(lib/dart.ts 원본 zip, 공시목록 JSON, lib/xbrl.ts XBRL)
const zip = new DartError(`DART 원본이 zip 이 아닙니다: ${xml.slice(0, 200)}`, "NOT_ZIP");
const list = new DartError(`DART 공시목록 오류 800: 시스템 점검으로 인한 서비스가 중지 중입니다.`, "800");
const xbrl = new DartError(`XBRL 원본이 없습니다(시스템 점검으로 인한 서비스가 중지 중입니다.)`, "NO_XBRL");
const outer = new DartError(`DART XBRL 내려받기 실패(${xbrl.message})`, "DOWNLOAD");
for (const [e, n] of [[zip, "원본 zip"], [list, "공시목록"], [xbrl, "XBRL(없다로 읽히던 문구)"], [outer, "XBRL 재시도 뒤 바깥 오류"]] as const)
  ok(e.code === "MAINTENANCE" && e.message === DART_MAINTENANCE_MSG, `${n} → 점검 중 안내`);
ok(/점검이 끝난 뒤 다시/.test(DART_MAINTENANCE_MSG) && !/curl|scripts\/|없습니다/.test(DART_MAINTENANCE_MSG), "문구에 재조회 시점, 내부 경로·curl·'없다' 없음");
const normal = new DartError("2025 결산 사업보고서가 DART 에 없습니다(아직 제출 전이거나 사업보고서 제출 대상이 아님).", "NO_REPORT");
ok(normal.code === "NO_REPORT" && /결산 사업보고서/.test(normal.message), "점검이 아닌 오류는 그대로");
console.log(fail ? `실패 ${fail}` : "통과"); process.exit(fail ? 1 : 0);
