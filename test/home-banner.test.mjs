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

test("홈 첫 장에 재방문 할인 조건과 소개 할인 예시, 할인계산기 링크가 보인다", () => {
  assert.match(panels[0], /aria-hidden="false"/);
  for (const label of ["첫 대여 후, 다음 대여 10% 할인", "학생 30%", "사업자 20%", "장기 최대 50%",
    "최대 2만원", "반납일부터 30일", "본인 1회", "소개 +5%", "히든 할인", "46.8%", "53,200원"]) {
    assert.ok(panels[0].includes(label), label);
  }
  assert.match(panels[0], /href="\/discount"[^>]*>내 할인 계산해보기/);
});

test("할인 뒤에 풀세트·FX3·부라노 배너가 이어지고 카톡과 인기 카메라가 유지된다", () => {
  assert.equal(panels.length, 4);
  assert.match(panels[1], /풀세트 구성 업그레이드[\s\S]*무선 송수신기/);
  assert.match(panels[2], /FX3 M\/V 세트/);
  assert.match(panels[3], /부라노/);
  for (const panel of panels) {
    assert.ok(panel.includes('href="https://pf.kakao.com/_xhPMls"'));
    assert.ok(panel.includes('href="https://pf.kakao.com/_xhPMls/friend"'));
  }
  assert.ok(html.indexOf("많이 찾는 카메라") > html.indexOf(banner) + banner.length);
  assert.ok(html.includes("/images/products/a7s3-body.png"));
});

test("첫 배너에서 소개받은 고객의 1회 제한과 소개자의 반복 혜택을 구분한다", () => {
  assert.ok(panels[0].includes("소개받은 신규 고객은 첫 대여 1회만 5% 할인"));
  assert.ok(panels[0].includes("소개한 분은 신규 고객을 소개할 때마다 5% 할인"));
});

test("홈·할인·약관 안내와 FAQ의 재방문 조건이 일치하고 회차 쿠폰은 노출하지 않는다", async () => {
  const { default: Discount } = await import("../client/src/pages/Discount.tsx");
  const { default: Terms } = await import("../client/src/pages/Terms.tsx");
  const { faqs } = await import("../client/src/lib/faq.ts");
  const discount = renderToStaticMarkup(React.createElement(Discount));
  const terms = renderToStaticMarkup(React.createElement(Terms));
  const faq = faqs.map(item=>item.a).join(" ");
  for (const page of [html,discount,faq]) {
    for (const phrase of ["재방문", "반납일부터 30일", "최대 2만원", "본인 1회", "다른 쿠폰"]) {
      assert.ok(page.includes(phrase), phrase);
    }
    assert.doesNotMatch(page,/3\/10|(?:3|10)회 쿠폰|쿠폰 자동 발급|전부 중복 적용|유효기간 2개월/);
  }
  assert.match(terms,/현재 할인 안내[\s\S]*다른 쿠폰이나 소개 할인/);
  assert.ok(discount.includes("34,650") && discount.includes("280,000"));
});
