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
test("배너 할인 예시와 수량, 장기 경계 및 소개", () => {
  const q = { ...emptyQuote, items:{71:2}, base:30, days:5, referral:true };
  assert.equal(estimate(q).net, 53200*5);
  assert.equal(estimate(q).gross, 292600);
  for (const [days, rate] of [[1,0],[2,10],[3,20],[5,20],[6,35],[9,35],[10,40],[14,40],[15,45],[19,45],[20,50]])
    assert.equal(estimate({...q,days}).long,rate);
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

test("회차 쿠폰이 저장돼 있어도 재방문 혜택으로 바뀌지 않고 장비와 할인은 유지", () => {
  const q = { ...emptyQuote, items:{71:1}, base:20 };
  for (const coupon of [5,10]) {
    const saved = cleanQuote({...q,coupon});
    assert.deepEqual(saved,q);
    assert.equal(estimate(saved).gross,44000);
    assert.doesNotMatch(quoteText(saved,"문의"),/쿠폰|재방문/);
  }
  assert.equal(cleanQuote({...q,revisit:"false"}).revisit,false);
  assert.equal(cleanQuote({...emptyQuote,revisit:true}).revisit,false);
});
test("재방문 10%는 실제 계약서처럼 부가세 포함 건당 최대 2만원이며 결제 전 확인", () => {
  const q={...emptyQuote,items:{71:1},revisit:true};
  assert.equal(estimate(q).gross,49500);
  assert.equal(estimate({...q,base:30}).gross,34650);
  assert.equal(estimate({...q,base:20}).gross,39600);
  const big={...q,items:{71:2},days:5,base:30};
  assert.equal(estimate(big).gross,288000);
  assert.equal(estimate(big).revisitSavings,20000);
  assert.match(quoteText(big,"문의"),/재방문.*10%.*확인[\s\S]*288,000원/);
  for (const n of [1,2,3,4,5,10]) {
    for (const days of [1,2,3,6,10,15,20]) {
      const x={...q,items:{106:n},base:30,days};
      const before=estimate({...x,revisit:false}).gross;
      const {gross, revisitSavings}=estimate(x);
      assert.ok(before-gross<=20000);
      assert.equal(revisitSavings,before-gross);
      assert.equal(gross%10,0);
      assert.ok(Math.abs(gross-Math.max(before*0.90,before-20000))<=10);
    }
  }
});
test("소개 링크와 재방문을 중복 계산하지 않고 소개 정보를 보존", () => {
  const q={...emptyQuote,items:{71:1},referral:true,referralCode:"ab".repeat(10),revisit:true};
  assert.equal(cleanQuote(q).revisit,false);
  assert.equal(estimate(q).gross,52250);
  assert.ok(quoteText(q,"문의").includes(q.referralCode));
  assert.doesNotMatch(quoteText(q,"문의"),/재방문/);
});

test("할인 계산기 정가에는 장기 할인을 적용하지 않고 절약액에는 모든 할인을 포함한다", () => {
  const fx3 = { ...emptyQuote, items: {71: 1}, days: 5 };
  const longOnly = estimate(fx3);
  assert.equal(longOnly.originalGross, 275000);
  assert.equal(longOnly.gross, 220000);
  const stacked = estimate({ ...fx3, base: 30, revisit: true });
  assert.equal(stacked.originalGross, 275000);
  assert.equal(stacked.gross, 138600);
  assert.equal(stacked.originalGross - stacked.gross, 136400);
  assert.equal(stacked.revisitSavings, 15400);
});
