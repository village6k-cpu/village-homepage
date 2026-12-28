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

test("홈 첫 장에 중복 할인 여섯 종류와 올바른 예시, 할인계산기 링크가 보인다", () => {
  assert.match(panels[0], /aria-hidden="false"/);
  for (const label of ["할인은 중복 적용됩니다", "학생 30%", "사업자 20%", "장기 최대 50%",
    "3/10 쿠폰", "소개 +5%", "히든 할인", "46.8%", "53,200원"]) {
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
