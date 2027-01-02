import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// 홈에서 배너 자체를 빼는 실수도 잡기 위해 실제 Home을 렌더링한다.
globalThis.React = React;
globalThis.location = new URL("https://www.village6k.co.kr/");
globalThis.window = { location, matchMedia: () => ({ matches: false }) };
const { default: Home } = await import("../client/src/pages/Home.tsx");
const html = renderToStaticMarkup(React.createElement(Home));
const banner = html.match(/<main[^>]*>\s*(<section[\s\S]*?<\/section>)/)?.[1] ?? "";
const panels = banner.split('<div role="group"').slice(1);

test("첫 배너는 모바일에도 할인 태그 6개를 표시하고 재방문과 소개를 구분한다", () => {
  assert.match(panels[0], /aria-hidden="false"/);
  const copy = panels[0].split("<aside")[0];
  assert.match(copy, /할인은 중복 적용됩니다/);
  assert.deepEqual([...copy.matchAll(/<span[^>]*>([^<]+)<\/span>/g)].map(match => match[1]), [
    "학생 30%", "개인사업자·프리랜서 20%", "장기 최대 50%", "재방문 10%", "소개 할인 5%", "히든 할인",
  ]);
  assert.match(copy, /재방문과 소개 중 택1/);
  assert.match(panels[0], /49\.6%/);
  assert.doesNotMatch(banner, /중복 불가|쓸 수 없|자동 지급|쿠폰|md:hidden|3\/10/);
  assert.equal(panels[0].split("50,400원").length, 2);
  assert.match(panels[0], /href="\/discount"[^>]*>내 할인 계산해보기/);
});

test("기존 배너 높이를 유지하고 오른쪽 카드는 데스크톱에서만 보여 준다", () => {
  assert.match(banner, /h-\[480px\].*md:h-\[560px\]/);
  for(const [i,name] of ["할인 계산 예시","무선 송수신기 혜택"].entries()) {
    const card = panels[i].match(/<aside[^>]*>[\s\S]*?<\/aside>/)?.[0] ?? "";
    assert.ok(card.includes(name), name);
    assert.match(card.match(/^<aside[^>]*>/)[0], /hidden md:block/);
    assert.equal((panels[i].match(/<a /g) ?? []).length, 1);
  }
  assert.match(panels[1], /무선 송수신기[\s\S]*추가 비용[\s\S]*₩0/);
});

test("BURANO 풀세트는 무선 기본 포함, PYXIS 포함 6종은 요청 시 무료 제공한다", async () => {
  const { Router, Route } = await import("wouter");
  const { default: ProductDetail } = await import("../client/src/pages/ProductDetail.tsx");
  const render = id => renderToStaticMarkup(React.createElement(Router, { ssrPath: "/product/" + id },
    React.createElement(Route, { path: "/product/:id", component: ProductDetail }))).replace(/<[^>]+>/g, " ");

  assert.match(panels[1], /BURANO 풀세트[^<]*기본 포함/);
  assert.match(panels[1], /PYXIS 6K 풀세트[\s\S]*위 6종은 예약 시 요청해 주세요/);
  assert.match(panels[1], /BURANO 기본 포함 · 나머지 6종 요청 시/);
  assert.doesNotMatch(panels[1], /무선 송수신기는 예약 시 요청|요청 시에만 제공/);
  for (const id of [1, 84, 112, 170, 179, 182]) {
    const detail = render(id);
    assert.ok(detail.includes("무선 송수신기 · 요청 시에만 제공"), String(id));
    assert.ok(detail.includes("기본 구성품") && detail.includes("예약 시 요청해 주세요"), String(id));
    assert.ok(detail.includes("추가 비용 없음"));
    assert.doesNotMatch(detail, /무선 송수신기 포함/);
  }
  const burano = render(13);
  assert.match(burano, /무선 송수신기 기본 포함/);
  assert.doesNotMatch(burano, /요청 시에만 제공|송수신기가 필요하면/);
  assert.match(burano.split("구성 장비")[1], /테라덱 볼트 1000 XT \(1:1\)\s+1\s/);
  assert.doesNotMatch(render(9), /무선 송수신기 기본 포함|요청 시에만 제공|테라덱 볼트 1000 XT/);
  for (const id of [101, 102]) assert.ok(render(id).split("구성 장비")[1].includes("무선 송수신기"));
});

test("할인 뒤에 풀세트·FX3·부라노 배너가 이어지고 카톡과 인기 카메라가 유지된다", () => {
  assert.equal(panels.length, 4);
  assert.match(panels[1], /풀세트 구성 업그레이드[\s\S]*무선 송수신기/);
  assert.match(panels[2], /FX3 M\/V 세트/);
  assert.match(panels[3], /부라노/);
  assert.ok(panels[2].includes('href="https://pf.kakao.com/_xhPMls"'));
  assert.ok(panels[3].includes('href="#products"'));
  assert.ok(panels[0].includes("본인 1회 · 최대 2만원"));
  assert.ok(html.indexOf("많이 찾는 카메라") > html.indexOf(banner) + banner.length);
  assert.ok(html.includes("/images/products/a7s3-body.png"));
});

test("많이 찾는 카메라 네 기종은 24시간 기본가와 학생·사업자 할인 금액을 구분한다", () => {
  const section = html.match(/<section aria-labelledby="popular-cameras"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.match(section, /24시간 기준 · 부가세 별도/);
  const cards = [...section.matchAll(/<a href="\/product\/(\d+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(cards.map(([, id, body]) => [id, body.replace(/<[^>]+>/g, "")]), [
    ["71", "FX3 바디 세트기본가 50,000원학생 30%35,000원사업자·프리랜서 20%40,000원"],
    ["70", "A7S3 바디 세트기본가 40,000원학생 30%28,000원사업자·프리랜서 20%32,000원"],
    ["21", "AX-700 캠코더기본가 30,000원학생 30%21,000원사업자·프리랜서 20%24,000원"],
    ["73", "FX6 바디 세트기본가 60,000원학생 30%42,000원사업자·프리랜서 20%48,000원"],
  ]);
});

test("무료 포함 홍보는 제거하고 할인 조건과 구성품 확인 방법은 유지한다", async () => {
  const { default: Location } = await import("../client/src/pages/Location.tsx");
  const locationHtml = renderToStaticMarkup(React.createElement(Location));
  const { default: Discount } = await import("../client/src/pages/Discount.tsx");
  const { default: Terms } = await import("../client/src/pages/Terms.tsx");
  const { faqs } = await import("../client/src/lib/faq.ts");
  const discount = renderToStaticMarkup(React.createElement(Discount));
  const terms = renderToStaticMarkup(React.createElement(Terms));
  const faq = faqs.map(item=>item.a).join(" ");
  for (const page of [html,discount,locationHtml,faq]) {
    assert.doesNotMatch(page,/배터리.{0,22}무료|무료로 포함|35,000원 상당 구성|배터리 3~4개|SD카드 2~3장/);
  }
  assert.match(faq, /장비별 구성품/);
  assert.match(discount, /소개받은 신규 고객/);
  assert.match(discount, /소개한 분/);
  for (const page of [discount,faq]) {
    for (const phrase of ["재방문", "반납일부터 30일", "최대 2만원", "본인 1회"]) {
      assert.ok(page.includes(phrase), phrase);
    }
    assert.doesNotMatch(page,/3\/10|(?:3|10)회 쿠폰|쿠폰 자동 발급|전부 중복 적용|유효기간 2개월/);
  }
  for(const page of [discount,faq,terms]) {
    assert.doesNotMatch(page,/다른 쿠폰.{0,30}(?:함께|불가)|재방문.{0,50}중복 불가/);
  }
  assert.match(terms,/현재 할인 안내/);
  assert.ok(discount.includes("34,650") && discount.includes("280,000"));
});

test("할인 계산기는 조건 안내보다 장비 선택과 부가세 포함 결제액을 먼저 보여 준다", async () => {
  const { default: Discount } = await import("../client/src/pages/Discount.tsx");
  const page = renderToStaticMarkup(React.createElement(Discount));
  const select = page.indexOf('aria-label="장비 선택"');
  const result = page.indexOf("예상 결제액");
  assert.match(page, /<button[^>]*aria-pressed="false"[^>]*>개인사업자·프리랜서 20%<\/button>/);
  assert.ok(select > 0 && select < result && result < page.indexOf('id="conditions"'));
  assert.match(page, /aria-label="대여 일수"[^>]*value="1"/);
  assert.match(page, /예상 결제액[\s\S]*부가세 포함[\s\S]*55,000원/);
  assert.match(page, /href="\/quote"[^>]*>내 견적에 담기/);
});
