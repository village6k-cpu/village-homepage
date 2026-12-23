import { KAKAO_URL, products } from "./products";

export const friendUrl = KAKAO_URL + "/friend";
// 카카오 파트너센터는 /chat을 모바일 전용으로 안내한다.
export const inquiryUrl = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  ? KAKAO_URL + "/chat"
  : KAKAO_URL;

const normalize = (text: string) => text.toLowerCase().replace(/[\s.·\-_/]/g, "")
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
const source = paid && ["model", "local", "category", "competitor"].includes(campaign)
  ? campaign : paid ? "naver" : "web";

export function inquiryTemplate(name: string) {
  return [
    source === "web" ? "[홈페이지 대여 문의]" : "[네이버 광고 대여 문의 / " + source + "]",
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
  if (!window.wcs || !window.wcs_add || new URLSearchParams(location.search).has("q")) return;
  window.wcs_add.wa = id;
  try { action(window.wcs); }
  catch { /* 분석 장애가 예약을 막지 않도록 한다. */ }
  finally { window.wcs_add.wa = adsId; }
}

export function trackPage() {
  measure(adsId, wcs => { wcs.inflow("village6k.co.kr"); window.wcs_do?.(); });
  measure(analyticsId, () => window.wcs_do?.());
}

export function trackAction(action: "ChatClick" | "FriendClick" | "TemplateCopy" | "PhoneClick") {
  measure(analyticsId, wcs => wcs.event(action, source));
  if (action === "ChatClick") measure(adsId, wcs => wcs.trans({ type: "lead" }));
}

export function startMeasurement() {
  if (!["www.village6k.co.kr", "village6k.co.kr"].includes(location.hostname)) return;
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
