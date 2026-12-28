/** 도구 등록 공통 — 인자 강제변환, 응답 형식, registerTool 추론 차단 도우미. */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

// 빈 값(null·""·공백)은 '안 준 값'이다. z.coerce.number()는 이것을 0으로 바꿔, 빈 칸이 0%·0원으로 계산됐다(2026-12-28 발견).
export const blank = (v: unknown) => (v === null || v === undefined || (typeof v === "string" && (!v.trim() || /^(null|n\/a|-)$/i.test(v.trim()))) ? undefined : typeof v === "string" ? v.replace(/,/g, "").replace(/%$/, "").trim() : v);
/** 선택 숫자 인자 — 빈 값은 미입력으로 본다 */
export const num = () => z.preprocess(blank, z.coerce.number().optional());
/** 꼭 있어야 하는 숫자(배열의 칸 등) — 빈 값이면 오류 */
export const numReq = () => z.preprocess(v => blank(v) ?? NaN, z.coerce.number());
export const bool = () => z.union([z.boolean(), z.enum(["true", "false"])]).transform(v => v === true || v === "true");
export const jsonArray = <T extends z.ZodTypeAny>(item: T) =>
  z.preprocess(v => (typeof v === "string" ? JSON.parse(v) : v), z.array(item));
export const jsonObject = <T extends z.ZodTypeAny>(shape: T) =>
  z.preprocess(v => (typeof v === "string" ? JSON.parse(v) : v), shape);
export const yyyymmdd = () => z.string().regex(/^\d{4}-?\d{2}-?\d{2}$/, "YYYYMMDD 또는 YYYY-MM-DD");

export const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
/** 오류 응답. 단 공시가 없는 것(NO_REPORT)은 조회 실패가 아니라 조회 결과이므로 오류 표시 없이 '조회 결과 없음'으로 돌려준다(2026-12-28) */
export const fail = (e: unknown) => {
  const m = (e as Error).message;
  if ((e as { code?: string }).code === "NO_REPORT") return { ...text(/^조회 결과 없음/.test(m) ? m : `조회 결과 없음 — ${m}`), structuredContent: { found: false, message: m } };
  return { content: [{ type: "text" as const, text: `오류: ${m}` }], isError: true };
};


/**
 * registerTool 의 제네릭 추론은 z.preprocess·transform 이 섞인 스키마에서 TS2589(타입 추론 과다)로 멈춘다.
 * 런타임 검증은 그대로 SDK 가 하고, 타입은 z.infer 로 핸들러에 직접 준다 — 추론만 이 한 곳에서 끊는다.
 */
export type ToolResult = { content: { type: "text"; text: string }[]; structuredContent?: Record<string, unknown>; isError?: boolean };
export function defineTool<S extends z.ZodTypeAny>(
  server: McpServer, name: string,
  meta: { title: string; description: string; annotations?: Record<string, boolean> },
  schema: S, fn: (args: z.infer<S>) => Promise<ToolResult>,
): void {
  (server.registerTool as unknown as (n: string, m: unknown, f: unknown) => void).call(server, name, { ...meta, inputSchema: schema }, fn);
}

