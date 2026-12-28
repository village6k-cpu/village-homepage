import test from "node:test";
import assert from "node:assert/strict";
import { kits, mergeItems, suggestions, parseRepeat, rentable } from "../client/src/lib/kits.ts";
import { cleanQuote, estimate, quoteText } from "../client/src/lib/quote.ts";
test("8개 구성은 현재 단가와 일치하고 기존 견적의 더 큰 수량은 유지", () => {
  assert.equal(new Set(kits.map(k=>k.slug)).size,8);
  for (const kit of kits) {
    const items = mergeItems({}, kit.items);
    assert.deepEqual(mergeItems(items,kit.items),items);
    assert.equal(estimate(cleanQuote({items})).daily,kit.daily);
    assert.ok(kit.rows.every(r=>rentable(r.product)));
  }
  assert.deepEqual(mergeItems({71:2,99:1},{71:1,105:2}),{71:2,99:1,105:2});
});
test("추천은 담긴 장비와 세트 구성품 제외", () => {
  const ids = items => suggestions(items).map(p=>p.id);
  assert.deepEqual(ids({71:1}),[106,99,105]);
  assert.ok(!ids({170:1}).includes(99));
  assert.ok(!ids({164:1}).includes(106));
  assert.ok(!ids({70:1,99:1,106:1,8:1}).some(id=>[99,106,105].includes(id)));
  assert.equal(ids({21:1})[0],59);
});
test("전체 구성이 유효한 경우만 재견적 가능", () => {
  assert.deepEqual(parseRepeat("#v1=71x1,99x2"),{71:1,99:2});
  for(const h of ["#v1=71x0","#v1=71x2,34x1","#v1=71x1,71x1","#v1=999x1","#v1=71x1&tel=1"]) assert.equal(parseRepeat(h),null);
});
test("코드는 신규 고객이 선택한 경우에만 양식에 첨부", () => {
  const q = cleanQuote({items:{71:1},referral:true,referralCode:"abcd".repeat(5)});
  assert.ok(quoteText(q,"문의").includes(q.referralCode));
  for(const change of [{referrer:true},{referral:false},{referralCode:"invalid"}]) assert.equal(cleanQuote({...q,...change}).referralCode,undefined);
});
test("카메라가 패키지 첫 줄에 보이며 카메라·짐벌·마이크 표지를 구분", () => {
  assert.ok(kits.every(k=>[7,21,70,71,179].includes(k.rows[0].product.id)));
  assert.equal(new Set(kits.map(k=>k.hero.id)).size,8);
});
