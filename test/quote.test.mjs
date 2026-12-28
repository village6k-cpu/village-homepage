import assert from "node:assert/strict";
import test from "node:test";
import { estimate, cleanQuote, emptyQuote, quoteText, rentalDays } from "../client/src/lib/quote.ts";
import { camcorders } from "../client/src/lib/camcorders.ts";
import { productComponents } from "../client/src/lib/productComponents.ts";
test("FX3·렌즈·짐벌과 학생 할인 및 부가세", () => {
  const q = { ...emptyQuote, items: {71:1,106:1,26:1}, base:30 };
  const result = estimate(q);
  assert.equal(result.daily, 110000);
  assert.equal(result.net, 77000);
  assert.equal(result.gross, 84700);
  assert.match(quoteText(q,"문의"), /RS4 프로 × 1[\s\S]*84,700원/);
});
test("배너 할인 예시와 수량, 장기 경계, 쿠폰 및 소개", () => {
  const q = { ...emptyQuote, items:{71:2}, base:30, days:5, referral:true };
  assert.equal(estimate(q).net, 53200*5);
  assert.equal(estimate(q).gross, 292600);
  for (const [days, rate] of [[1,0],[2,10],[3,20],[5,20],[6,35],[9,35],[10,40],[14,40],[15,45],[19,45],[20,50]])
    assert.equal(estimate({...q,days}).long,rate);
  const coupon = estimate({...q, coupon:10});
  assert.equal(coupon.net, 252000);
  assert.equal(coupon.gross, 277200);
  assert.equal(coupon.combinedGross, 263340);
  assert.match(quoteText({...q, coupon:10}, "문의"),/277,200원[\s\S]*263,340원[\s\S]*확인 부탁드립니다/);
  assert.equal(estimate(q).combinedGross, undefined);
  assert.match(coupon.labels,/별도 문의/);
  assert.equal(estimate({...q,items:{106:1},days:1}).gross,18290);
});
test("한국 시간 27시간 초과 및 잘못된 기간은 견적 복사 제외", () => {
  const start = "2026-12-01T10:00";
  assert.equal(rentalDays(start,"2026-12-02T13:00"),1);
  assert.equal(rentalDays(start,"2026-12-02T13:01"),2);
  assert.equal(rentalDays(start,"2026-12-03T13:00"),2);
  for(const end of ["",start,"2026-12-01T09:59"]) assert.equal(quoteText({...emptyQuote,items:{21:1},start,end},"문의"),"");
  assert.equal(quoteText(emptyQuote,"문의"),"");
});
test("저장된 수량과 할인 검증 및 캠코더 광고 구성품 일치", () => {
  assert.deepEqual(cleanQuote({items:{21:1,7:0,16:-1,999:2},days:-1,coupon:99,base:100}),{...emptyQuote,items:{21:1}});
  for (const cam of camcorders) {
    assert.equal(cam.product.priceDay,cam.id===7 ? 50000 : 30000);
    assert.match(productComponents[cam.id][0].name,/메모리\*1.*배터리\*2/);
  }
});
test("광고 출처 및 허용한 장비 코드만 유지", async () => {
  const session = new Map();
  globalThis.window = { location:new URL("https://www.village6k.co.kr/product/21?utm_source=naver&utm_medium=cpc&utm_campaign=model&utm_content=ax700_v1"),sessionStorage:{
    setItem:(k,v)=>session.set(k,v),getItem:k=>session.get(k),removeItem:k=>session.delete(k)
  }};
  globalThis.document = { referrer:"" };
  const a = await import("../client/src/lib/rental.ts?ad");
  window.location = new URL("https://www.village6k.co.kr/quote");
  const b = await import("../client/src/lib/rental.ts?reload");
  assert.equal(a.inquiryHeading,b.inquiryHeading);
  assert.match(b.inquiryHeading,/model \/ ax700/);
  window.location.search="?utm_medium=cpc&utm_source=naver&utm_content=arbitrary_v1";
  const c = await import("../client/src/lib/rental.ts?other");
  assert.doesNotMatch(c.inquiryHeading,/arbitrary/);
});

test("소개받은 고객과 소개한 분을 문의 문구로 구분하되 각각 한 건에 5%만 계산", () => {
  const first = cleanQuote({...emptyQuote,items:{21:1},referral:true});
  const returning = cleanQuote({...first,referrer:true});
  assert.equal(estimate(first).net,28500);
  assert.equal(estimate(returning).net,28500);
  assert.match(quoteText(first,"문의"), /소개받은 신규 고객/);
  assert.match(quoteText(returning,"문의"), /신규 고객을 소개했습니다/);
  assert.doesNotMatch(quoteText(returning,"문의"),/소개자 성함/);
});
