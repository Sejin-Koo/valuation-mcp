// 빈 값·단위 착각·거래정지 경고 (외부 호출 없음)
import assert from "node:assert/strict";
import { z } from "zod";
import { num, numReq, jsonArray } from "../lib/common.js";
import { calculateWacc } from "../lib/wacc.js";
import { peerStatistics } from "../lib/peer-stats.js";
import { computeBetaFromSeries } from "../lib/beta.js";

const S = z.object({ a: num().optional(), b: num().nullable().optional(), c: jsonArray(numReq()).optional() });
assert.deepEqual(S.parse({ a: null, b: "" }).a, undefined);
assert.equal(S.parse({ a: "", b: "" }).b, undefined);
assert.equal(S.parse({ b: null }).b, null);
assert.equal(S.parse({ a: "1,234.5" }).a, 1234.5); assert.equal(S.parse({ a: 0 }).a, 0); assert.equal(S.parse({ a: "0" }).a, 0);
assert.deepEqual(S.parse({ c: "[1,\"2\"]" }).c, [1, 2]);
assert.throws(() => S.parse({ c: [1, null] })); assert.throws(() => S.parse({ a: "abc" }));

const base = { risk_free_pct: 3, mrp_pct: 8, beta: 1, cost_of_debt_pct: 5, tax_rate_pct: 22 };
assert.equal((await calculateWacc({ ...base, debt_to_equity: 0.5 })).warnings.length, 0);
assert.match((await calculateWacc({ ...base, debt_to_equity: 50 })).warnings.join(), /5000%/);
assert.match((await calculateWacc({ ...base, debt_weight_pct: 0.3 })).warnings.join(), /30으로/);
for (const bad of [{ debt_weight_pct: -5 }, { debt_weight_pct: 120 }, { debt_to_equity: -1 }, { debt_to_equity: 0.5, tax_rate_pct: 120 }]) await assert.rejects(calculateWacc({ ...base, ...bad }));

const p = peerStatistics([{ code: "1", marketCap: 100, ibd: 10, cash: 5, operatingIncome: 10 }], { metrics: ["ev_ebit"] });
assert.match(p.warnings.join(), /nci/); assert.match(p.warnings.join(), /incomeMonths/);

const days: string[] = []; for (let t = Date.UTC(2024, 0, 1); t <= Date.UTC(2026, 0, 2); t += 86400000) { const d = new Date(t); if (d.getUTCDay() % 6) days.push(d.toISOString().slice(0, 10).replace(/-/g, "")); }
const idx = days.map((date, i) => ({ date, close: 100 + 10 * Math.sin(i / 7) }));
const mk = (halt: boolean) => days.map((date, i) => ({ date, close: halt && i > 300 && i < 360 ? 50 : 50 + 6 * Math.sin(i / 7), volume: halt && i > 300 && i < 360 ? 0 : 10 }));
assert.match(computeBetaFromSeries(mk(true), idx, "20260102", ["Weekly-2Y"])[0].warnings.join(), /거래량 0인 날/);
assert.doesNotMatch(computeBetaFromSeries(mk(false), idx, "20260102", ["Weekly-2Y"])[0].warnings.join(), /거래량 0/);
console.log("통과");
