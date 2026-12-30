import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { fieldGuides } from "../client/src/lib/fieldGuides.ts";
import { kits } from "../client/src/lib/kits.ts";
import { formatPrice } from "../client/src/lib/products.ts";
import { emptyQuote, estimate } from "../client/src/lib/quote.ts";
import FieldGuideQuote from "../client/src/components/FieldGuideQuote.tsx";

// Vite 환경값만 치환해 장비 사용법 화면의 검색 코드를 네트워크 요청 없이 실행한다.
const source = readFileSync(new URL("../client/src/lib/equipmentGuides.ts", import.meta.url), "utf8");
const { code } = transformSync(source, { loader: "ts", format: "esm", define: { "import.meta.env": "{}" } });
const { filterEquipmentGuides } = await import("data:text/javascript," + encodeURIComponent(code));
const interview = fieldGuides.find(g => g.id === "two-person-interview");
const film = fieldGuides.find(g => g.id === "student-short-film");
const render = (g, overrides) => renderToStaticMarkup(
  React.createElement(Router, { ssrPath: "/guide/" + g.id },
    React.createElement(FieldGuideQuote, { ...g.rentalExample, ...overrides })),
);

test("필수 연결 안내가 먼저 나오고 두 글은 장비명과 촬영 목적 모두로 검색된다", () => {
  assert.deepEqual(fieldGuides.slice(0, 3).map(g => g.id),
    ["smallhd-safe-connection", "lighting-safe-connection", "recorder-mic-setup"]);
  assert.equal(new Set(fieldGuides.map(g => g.id)).size, fieldGuides.length);
  for (const [g, queries] of [
    [interview, ["유튜브 2인 인터뷰", "FX3", "UWP D21", "핀마이크 녹음"]],
    [film, ["장비 예산 30만원", "졸업작품", "FX6", "단편영화 동시녹음"]],
  ]) {
    assert.ok(existsSync(new URL("../client/public" + g.imageUrl, import.meta.url)));
    for (const q of queries) assert.ok(filterEquipmentGuides(fieldGuides, q).includes(g), q);
  }
});

test("가이드 예시는 패키지 수량과 고객 견적 계산기의 장기 할인 및 부가세를 그대로 사용한다", () => {
  for (const [g, slug, days] of [[interview, "youtube", 1], [film, "short-film", 2]]) {
    const kit = kits.find(k => k.slug === slug);
    const html = render(g);
    assert.ok(html.includes('href="/packages/' + slug + '"'));
    assert.ok(html.includes(days * 24 + "시간"));
    for (const base of [0, 20, 30]) {
      const q = estimate({ ...emptyQuote, items: kit.items, base, days });
      assert.ok(html.includes(q.labels));
      assert.ok(html.includes(formatPrice(q.gross)));
    }
  }
  assert.match(render(interview), /UWP-D21 × 2/);
  assert.match(render(film), /학생 30% · 장기 10%/);
});

test("학생 예산을 초과해도 남은 금액처럼 표시하지 않으며 누락된 구성은 링크를 만들지 않는다", () => {
  const items = kits.find(k => k.slug === "short-film").items;
  const q = estimate({ ...emptyQuote, items, days: 2, base: 30 });
  assert.ok(render(film).includes(formatPrice(300000 - q.gross)));
  assert.match(render(film, { budget: q.gross - 500 }), /500원이 더 필요/);
  assert.equal(render(film, { slug: "missing" }), "");
});
