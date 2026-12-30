import test from "node:test";
import assert from "node:assert/strict";
import { handoff } from "../client/src/lib/quoteHandoff.ts";
import { kitLink, parseRepeat } from "../client/src/lib/kits.ts";
import { cleanQuote } from "../client/src/lib/quote.ts";

test("복사 성공 후 한 번만 이동, 거부·실패 시 수동 복사, 복사 전용은 이동 없음",async()=>{
  const taps=[];
  const copy=async t=>{await Promise.resolve();taps.push(t)};
  const done=()=>taps.push("copied");
  const open=()=>taps.push("open");
  assert.equal(await handoff("견적",true,copy,done,open),"copied");
  assert.equal(await handoff("실패",true,async()=>{throw Error()},done,open),"manual");
  assert.equal(await handoff("",true,copy,done,open),"manual");
  assert.equal(await handoff("복사",false,copy,done,open),"copied");
  assert.equal(await handoff("차단",true,copy,done,()=>{throw Error()}),"retry");
  assert.deepEqual(taps,["견적","copied","open","복사","copied","차단","copied"]);
});
test("팀 링크는 상품 번호와 수량만 포함하고 유효한 구성만 통째로 복원",()=>{
  const q=cleanQuote({items:{71:1,106:2},base:30,referral:true,referralCode:"a".repeat(20),
    start:"2027-01-01T11:00",sessions:[{start:"2027-01-03T12:00",end:"2027-01-03T14:00",extra:"x"}]});
  assert.deepEqual(q.sessions,[{start:"2027-01-03T12:00",end:"2027-01-03T14:00"}]);
  assert.equal(kitLink(q.items),"https://www.village6k.co.kr/rebook?view=team#v1=71x1,106x2");
  assert.deepEqual(parseRepeat(new URL(kitLink(q.items)).hash),q.items);
  for(const items of [{},{71:0},{71:1,9999:1},{71:1000}]) assert.equal(kitLink(items),null);
  assert.equal(cleanQuote({...q,items:{}}).sessions,undefined);
});
test("제휴·촬영 가이드와 네이버 당일 문의를 구분하며 임의 값은 저장하지 않음",async()=>{
  const store=new Map();
  globalThis.window={location:new URL("https://www.village6k.co.kr/packages/interview"),sessionStorage:{
    getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)
  }};
  globalThis.document={referrer:""};
  const cases=[
    ["studio","partner","st01","[스튜디오 대여 문의 / st01]"],
    ["studio","partner","st10","[스튜디오 대여 문의 / st10]"],
    ["studio","partner","st11","[홈페이지 대여 문의]"],
    ["naverblog","organic","two","[촬영 가이드 대여 문의 / naverblog_two]"],
    ["instagram","organic","film","[촬영 가이드 대여 문의 / instagram_film]"],
    ["naver","cpc","local","[네이버 광고 대여 문의 / local / urgent]"],
    ["studio","partner","private","[홈페이지 대여 문의]"]
  ];
  for(const [i,[source,medium,campaign,expected]] of cases.entries()){
    window.location.search="?utm_source="+source+"&utm_medium="+medium+"&utm_campaign="+campaign+"&utm_content=urgent_v1";
    assert.equal((await import("../client/src/lib/rental.ts?flow"+i)).inquiryHeading,expected);
    window.location.search="";
    assert.equal((await import("../client/src/lib/rental.ts?verify"+i)).inquiryHeading,expected);
    assert.ok(!JSON.stringify([...store]).includes("private"));
  }
});
