import test from "node:test";
import assert from "node:assert/strict";

const location = new URL("https://www.village6k.co.kr/?utm_source=naver&utm_medium=cpc&utm_campaign=model");
globalThis.location = location;
globalThis.window = { location };
const rental = await import("../client/src/lib/rental.ts");

test("rental intent and punctuation return the advertised equipment", () => {
  for (const [query, id] of [["AX700대여",21],["소니 FX-3 렌탈",71],["A7S III",70],
    ["2470gm2",106],["70-200 GM II",107],["RS4 Pro",26],["UWP-D21",105]]) {
    assert.ok(rental.findEquipment(query).some(p => p.id === id),query);
  }
  for (const [term, id] of [["소니 GM 16-35mm",198],["소니 24-70mm GM 1세대",199],["소니 GM 70-200mm II",107]]) {
    const results = rental.findEquipment(term);
    assert.deepEqual(results.map(p => p.id), [id], term);
  }
  assert.equal(rental.findEquipment(" ").length,0);
  assert.match(rental.inquiryTemplate("FX3"),/네이버 광고 대여 문의 \/ model.*\n.*FX3/);
});
test("desktop channel, mobile chat and friend links are distinct", async () => {
  assert.equal(rental.inquiryUrl,"https://pf.kakao.com/_xhPMls");
  Object.defineProperty(globalThis, "navigator", {value:{userAgent:"iPhone"}, configurable:true});
  const mobile = await import("../client/src/lib/rental.ts?mobile");
  assert.equal(mobile.inquiryUrl,rental.inquiryUrl+"/chat");
  assert.equal(mobile.friendUrl,rental.inquiryUrl+"/friend");
});
test("one view per key, chat only as lead, no free-text search tracking", () => {
  const ads="s_3a5e7e3fdb41", analytics="1306dbd210301c0", logs=[];
  window.wcs_add={wa:ads};
  const log = (...args) => logs.push([window.wcs_add.wa,...args]);
  window.wcs_do=()=>log("pv");
  window.wcs={inflow:domain=>log(domain),event:log,trans:data=>log(data.type)};
  rental.trackPage();
  for(const action of ["FriendClick","TemplateCopy","ChatClick"]) rental.trackAction(action);
  assert.deepEqual(logs,[[ads,"village6k.co.kr"],[ads,"pv"],[analytics,"pv"],
    [analytics,"FriendClick","model"],[analytics,"TemplateCopy","model"],[analytics,"ChatClick","model"],[ads,"lead"]]);
  location.search="?q=example";
  rental.trackPage();
  assert.equal(logs.length,7);
  location.search="";
  window.wcs.event=()=>{throw Error("blocked")};
  rental.trackAction("FriendClick");
  assert.equal(window.wcs_add.wa,ads);
});
