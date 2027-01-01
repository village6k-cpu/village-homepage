import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { crewGear, dayPrice } from "../client/src/lib/crew.ts";
import { cameraContents } from "../client/src/lib/cameraContents.ts";
import { emptyQuote, estimate, quoteText, setQuantity, updateQuote } from "../client/src/lib/quote.ts";
import { handoff } from "../client/src/lib/quoteHandoff.ts";

const store = new Map();
globalThis.React = React;
globalThis.location = new URL("https://www.village6k.co.kr/packages/crew");
globalThis.document = {referrer:""};
globalThis.window = {location, matchMedia:()=>({matches:false}),sessionStorage:{
  getItem:k=>store.get(k), setItem:(k,v)=>store.set(k,v), removeItem:k=>store.delete(k)
}};
const { default:Crew } = await import("../client/src/pages/Crew.tsx");
const {inquiryHeading} = await import("../client/src/lib/rental.ts");
const adQuery = "?utm_source=naver&utm_medium=cpc&utm_campaign=local&utm_content=crew_v1";
const heading = "[네이버 광고 대여 문의 / local / crew]";

test("제작팀 화면은 출처와 무관하게 7종 단품과 기존 할인만 제공한다", () => {
  const html = renderToStaticMarkup(React.createElement(Crew));
  assert.equal(inquiryHeading,"[홈페이지 대여 문의]");
  assert.deepEqual(crewGear.map(p=>p.id),[71,70,73,106,107,105,99]);
  for (const p of crewGear) {
    assert.ok(html.includes('href="/product/'+p.id+'"'));
    for(const base of [0,20,30]) {
      assert.equal(dayPrice(p,base),estimate({...emptyQuote,items:{[p.id]:1},base}).gross);
    }
  }
  assert.deepEqual([0,20,30].map(base=>dayPrice(crewGear[0],base)),[55000,44000,38500]);
  assert.match(html,/55,000원/);
  assert.equal((html.match(/CF-A 160 2장/g) || []).length,3);
  assert.match(html,/개인사업자·프리랜서 20%/);
  assert.match(html,/학생 30%/);
  assert.doesNotMatch(html,/28%|SD카드|재고 확정/);
  for (const [i,batteries] of [3,3,2].entries()) {
    assert.equal(cameraContents(crewGear[i]),"CF-A 160 2장 · 배터리 "+batteries+"개 포함");
  }
});

test("이미 담은 수량·일정·소개 할인 보존, 홍대 수령 문의와 기존 양식 분리", () => {
  const prev={...emptyQuote,items:{106:2},base:20,referral:true,start:"2027-01-11T12:00",end:"2027-01-12T12:00"};
  updateQuote(prev);
  setQuantity(crewGear[0],1);
  const q=JSON.parse(store.get("village-quote-v1"));
  assert.deepEqual(q,{...prev,items:{71:1,106:2}});
  assert.equal(estimate(q).gross,83600);
  const text = quoteText(q,heading,true);
  for(const expected of [heading,"홍대 수령","함께 사용할 기종","GM II × 2","83,600원","2027-01-11 12:00"]) assert.ok(text.includes(expected));
  assert.doesNotMatch(quoteText(q,inquiryHeading),/네이버|함께 사용할 기종/);
  assert.equal(quoteText({...q,end:""},heading,true),"");
});

test("지정된 광고 경로만 제작팀으로 분류하고 카톡 한 번에 lead 한 건만 기록한다", async () => {
  location.search=adQuery+"&utm_term=private";
  const entry=await import("../client/src/lib/rental.ts?crew1");
  assert.equal(entry.inquiryHeading,heading);
  assert.equal(entry.crewAd,true);
  assert.doesNotMatch(store.get("village-ad-source"),/private/);
  location.pathname="/quote"; location.search="";
  const quote=await import("../client/src/lib/rental.ts?crew2");
  assert.equal(quote.inquiryHeading,heading);
  const logs=[];
  window.wcs_add={wa:""};
  window.wcs={event:(...args)=>logs.push(args), trans:({type})=>logs.push(type)};
  const send=write=>handoff("견적",true,write,()=>quote.trackAction("QuoteCopy"),()=>quote.trackAction("ChatClick"));
  assert.equal(await send(async()=>{throw Error("blocked")}),"manual");
  assert.deepEqual(logs,[]);
  assert.equal(await send(async()=>{}),"copied");
  assert.deepEqual(logs,[["QuoteCopy","local"],["ModelQuoteCopy","crew"],["ChatClick","local"],["ModelChatClick","crew"],"lead"]);
  store.set("village-ad-source",JSON.stringify({source:"local",modelCode:"crew",time:Date.now()-1801000}));
  assert.equal((await import("../client/src/lib/rental.ts?expired")).inquiryHeading,inquiryHeading);
  location.search=adQuery;
  assert.equal((await import("../client/src/lib/rental.ts?wrongpath")).crewAd,false);
  location.pathname="/packages/crew";
  location.search=adQuery.replace("crew_v1","crew_v2");
  assert.equal((await import("../client/src/lib/rental.ts?wrongversion")).crewAd,false);
});
