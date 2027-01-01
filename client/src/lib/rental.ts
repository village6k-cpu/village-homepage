import { KAKAO_URL, products } from "./products";

export const friendUrl = KAKAO_URL + "/friend";
// 카카오 파트너센터는 /chat을 모바일 전용으로 안내한다.
export const inquiryUrl = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  ? KAKAO_URL + "/chat"
  : KAKAO_URL;

const normalize = (text: string) => text.toLowerCase().replace(/[\s.·\-_/]/g, "")
  .replace(/[(]1세대[)]/g, "1세대")
  .replace(/gm(1635|2470|70200)(?:mm)?/g, "$1gm")
  .replace(/(1635|2470|70200)mmgm/g, "$1gm")
  .replace(/대여$|렌탈$|렌트$/, "").replace(/gmii/g, "gm2")
  .replace(/a7siii/g, "a7s3").replace(/rs4pro/g, "rs4프로");

export function findEquipment(text: string) {
  const term = normalize(text);
  if (!term) return [];
  return products.filter(p => normalize(p.name).includes(term) || normalize(p.category).includes(term) ||
    normalize(p.name).replace(/바디세트|바디/g, "").includes(term));
}

const params = new URLSearchParams(window.location.search);
const campaign = params.get("utm_campaign") || "";
const paid = params.get("utm_source") === "naver" && params.get("utm_medium") === "cpc";
const campaigns = ["model", "local", "category", "competitor"];
const adCodes = new Set(["ax700", "ax43a", "z90", "camcorder", "fx3_body", "fx3_full", "fx6", "a7s3",
  "a7m5", "a7m4", "gm2470", "gm70200", "uwpd21", "rs4pro", "insta360x5", "fx30", "burano", "fx9", "a7c2", "r6m2", "rf100500", "lens", "urgent", "audio", "light", "fullset", "tripod", "gimbal", "sony_lens"]);
const code = (params.get("utm_content") || "").replace(/_v[0-9]+$/, "");
const partnerCode = /^st(0[1-9]|10)$/;
const articleCode = /^(naverblog|instagram)_(two|film)$/;
const article = params.get("utm_source") + "_" + campaign;
const linkSource = params.get("utm_source") === "studio" && params.get("utm_medium") === "partner" && partnerCode.test(campaign)
  ? campaign : params.get("utm_medium") === "organic" && articleCode.test(article) ? article : "";
const knownSource = (s: string) => [...campaigns, "naver"].includes(s) || partnerCode.test(s) || articleCode.test(s);
let source = paid ? (campaigns.includes(campaign) ? campaign : "naver") : linkSource || "web";
const crewEntry = paid && campaign === "local" && window.location.pathname === "/packages/crew" &&
  params.get("utm_content") === "crew_v1";
let modelCode = crewEntry ? "crew" : paid && adCodes.has(code) ? code : "";
// 같은 탭에서 새로고침해도 광고 출처를 유지하되 검색어나 임의의 링크 값은 보관하지 않는다.
try {
  const key = "village-ad-source";
  if (paid || linkSource) window.sessionStorage.setItem(key, JSON.stringify({source, modelCode, time: Date.now()}));
  else if (params.has("utm_source") || document.referrer && new URL(document.referrer).origin !== window.location.origin) {
    window.sessionStorage.removeItem(key);
  } else {
    const saved = JSON.parse(window.sessionStorage.getItem(key) || "null");
    if (saved && Date.now() - saved.time < 1800000 && typeof saved.source === "string" && knownSource(saved.source)) {
      source = saved.source;
      modelCode = adCodes.has(saved.modelCode) || (source === "local" && saved.modelCode === "crew") ? saved.modelCode : "";
    }
  }
} catch { /* 저장소 접근이 제한된 경우 현재 페이지 기준으로만 분류 */ }
export const crewAd = source === "local" && modelCode === "crew";
export const inquiryHeading = source === "web" ? "[홈페이지 대여 문의]" :
  partnerCode.test(source) ? "[스튜디오 대여 문의 / " + source + "]" :
  articleCode.test(source) ? "[촬영 가이드 대여 문의 / " + source + "]" :
  "[네이버 광고 대여 문의 / " + source + (modelCode ? " / " + modelCode : "") + "]";

export function inquiryTemplate(name: string) {
  return [
    inquiryHeading,
    "장비 및 수량: " + name + " × 1",
    "대여 시작 일시: ",
    "반납 일시: ",
    "이름 / 연락처: ",
    "구분(학생·사업자·프리랜서·일반): ",
    "예약 가능 여부와 견적을 부탁드립니다.",
  ].join("\n");
}

// 네이버 애널리틱스와 검색광고는 발급 ID가 다르다.
// 방문 분석용 호출이 끝나면 광고용 키를 복원해 전환이 섞이지 않도록 한다.
const analyticsId = "1306dbd210301c0";
const adsId = "s_3a5e7e3fdb41";
declare global {
  interface Window {
    wcs_add?: { wa: string };
    wcs?: {
      inflow(domain: string): void;
      event(category: string, action: string): void;
      trans(data: { type: string }): void;
    };
    wcs_do?: () => void;
  }
}

function measure(id: string, action: (wcs: NonNullable<Window["wcs"]>) => void) {
  if (location.pathname === '/invite' || location.pathname === '/rebook' || !window.wcs || !window.wcs_add || new URLSearchParams(location.search).has("q")) return;
  window.wcs_add.wa = id;
  try { action(window.wcs); }
  catch { /* 분석 장애가 예약을 막지 않도록 한다. */ }
  finally { window.wcs_add.wa = adsId; }
}

export function trackPage() {
  measure(adsId, wcs => { wcs.inflow("village6k.co.kr"); window.wcs_do?.(); });
  measure(analyticsId, () => window.wcs_do?.());
}

export function trackAction(action: "ChatClick" | "FriendClick" | "TemplateCopy" | "PhoneClick" | "QuoteAdd" | "QuoteCopy" | "RepeatAdd" | "RelatedAdd" | "PackageAdd" | "InviteStart" | "TeamShare" | "TeamAdd" | "KitSave" | "ListInquiry" | "SeriesCopy" | "InterviewKit" | "FilmKit") {
  measure(analyticsId, wcs => wcs.event(action, source));
  if (modelCode) measure(analyticsId, wcs => wcs.event("Model" + action, modelCode));
  if (action === "ChatClick") measure(adsId, wcs => wcs.trans({ type: "lead" }));
}

let started = false;
export function startMeasurement() {
  if (started) return;
  if (location.pathname === "/invite" || location.pathname === "/rebook") return;
  if (!["www.village6k.co.kr", "village6k.co.kr"].includes(location.hostname)) return;
  started = true;
  window.wcs_add = { wa: adsId };
  const tag = document.createElement("script");
  tag.src = "https://wcs.naver.net/wcslog.js";
  tag.async = true;
  tag.onload = trackPage;
  document.head.appendChild(tag);
  document.addEventListener("click", event => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (!link) return;
    if (link.href === friendUrl) trackAction("FriendClick");
    else if (link.href === inquiryUrl || link.href === KAKAO_URL) trackAction("ChatClick");
    else if (link.protocol === "tel:") trackAction("PhoneClick");
  });
}
