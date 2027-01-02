import { useSyncExternalStore } from "react";
import { formatPrice, products, type Product } from "./products";

export type Quote = {
  items: Record<number, number>;
  days: number;
  base: number;
  revisit: boolean;
  referral: boolean;
  referralCode?: string;
  referrer?: boolean;
  sessions?: { start: string; end: string }[];
  start: string;
  end: string;
};
export const emptyQuote: Quote = { items: {}, days: 1, base: 0, revisit: false, referral: false, start: "", end: "" };
export const rentalTerms = [
  { days: 1, label: "1일", rate: 0 }, { days: 2, label: "2일", rate: 10 },
  { days: 3, label: "3~5일", rate: 20 }, { days: 6, label: "6~9일", rate: 35 },
  { days: 10, label: "10~14일", rate: 40 }, { days: 15, label: "15~19일", rate: 45 },
  { days: 20, label: "20일 이상", rate: 50 },
];

const validDate = (date: unknown): date is string => typeof date === "string" &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(date) && Number.isFinite(Date.parse(date + "+09:00"));
const validCount = (n: number) => Number.isInteger(n) && n > 0 && n <= 999;
export function cleanQuote(input: Partial<Quote> | null): Quote {
  const items: Quote["items"] = {};
  for (const p of products) {
    const qty = input?.items?.[p.id] ?? 0;
    if (p.tag !== "입고예정" && validCount(qty)) items[p.id] = qty;
  }
  const { days = 1, base = 0, revisit, referral, start, end } = input ?? {};
  const sessions = Array.isArray(input?.sessions) && input.sessions.length <= 4
    ? input.sessions.map(s => ({ start: validDate(s?.start) ? s.start : "", end: validDate(s?.end) ? s.end : "" })) : [];
  return {
    ...(sessions.length && Object.keys(items).length ? {sessions} : {}),
    items, days: validCount(days) ? days : 1, base: [20,30].includes(base) ? base : 0,
    // 이전 저장값의 회차 쿠폰은 새 혜택으로 승계하지 않는다.
    revisit: revisit === true && referral !== true && Object.keys(items).length > 0,
    referral: referral === true,
    ...(referral === true && input?.referrer === true ? {referrer:true} : {}),
    ...(referral === true && !input?.referrer && typeof input?.referralCode === "string" && /^[a-f0-9]{20}$/.test(input.referralCode) ? {referralCode:input.referralCode} : {}),
    start: validDate(start) ? start : "", end: validDate(end) ? end : "",
  };
}

// 계약서의 calcRentalDays 및 applyContractPaymentFormula_와 동일한 일수·세금·절상 기준
export function rentalDays(start: string, end: string) {
  if (!validDate(start) || !validDate(end)) return 0;
  const hours = (Date.parse(end + "+09:00") - Date.parse(start + "+09:00")) / 3600000;
  return hours > 0 ? Math.max(1, Math.ceil((hours - 3) / 24)) : 0;
}

export const revisitLabel = "재방문 10% (최대 2만원)";
export const revisitTerms = "2027년 1월 1일부터 첫 유료 대여를 시작한 신규 고객에게 본인 확인·반납·결제 완료 후 자동 지급됩니다. 반납일부터 30일 이내 다음 대여에 본인 1회만 사용하실 수 있어요.";
export const revisitUse = "기본·장기 할인과 함께 적용할 수 있어요. 내 예약에서 사용 기한을 확인하고 결제 전에 직원에게 말씀해 주세요.";

export function estimate(q: Quote) {
  const days = q.start || q.end ? rentalDays(q.start, q.end) : q.days;
  const long = rentalTerms.filter(t => days >= t.days).at(-1)?.rate ?? 0;
  const revisit = q.revisit === true && !q.referral;
  const labels = [
    q.base === 30 ? "학생 30%" : q.base === 20 ? "개인사업자·프리랜서 20%" : "일반",
    long && "장기 " + long + "%",
    revisit && revisitLabel + " · 적용 전 확인",
    q.referral && "소개 5%",
  ].filter(Boolean).join(" · ");
  const rows = products.filter(p => q.items[p.id]).map(p => ({ product: p, qty: q.items[p.id] }));
  const daily = rows.reduce((sum, r) => sum + r.product.priceDay * r.qty, 0);
  const subtotal = daily * days;
  const regular = subtotal * (100 - q.base) * (100 - long) / 10000;
  // 운영 계약서 returnBenefitFormula_와 동일하게 합산 대여료에서 한 번만 차감한다.
  const amount = revisit ? Math.max(regular * 0.9, regular - 20000 / 1.1)
    : q.referral ? regular * 0.95 : regular;
  const net = Math.round(amount);
  // 부가세 10%를 더한 뒤 10원 단위로 올림한다. 부동소수점 오차는 미리 제거한다.
  const withVat = (value: number) => Math.ceil(Number((value * 1.1).toFixed(6)) / 10) * 10;
  const originalGross = withVat(subtotal);
  const gross = withVat(amount);
  const revisitSavings = revisit ? withVat(regular) - gross : 0;
  return { rows, daily, days, long, subtotal, labels, net, originalGross, gross, revisitSavings };
}

export function quoteText(q: Quote, heading: string, crew = false) {
  const result = estimate(q);
  if (!result.days || !result.rows.length) return "";
  return [
    heading,
    ...result.rows.map(({product, qty}) => "· " + product.name + " × " + qty),
    "대여 시작 일시: " + q.start.replace("T"," "), "반납 일시: " + q.end.replace("T"," "),
    "대여 기간: " + result.days + "일", "할인 구분: " + result.labels,
    ...(q.referral ? [q.referrer ? "신규 고객을 소개했습니다. 소개자 할인 확인 부탁드립니다." : q.referralCode ? "소개받은 신규 고객입니다. 소개 코드: " + q.referralCode : "소개받은 신규 고객입니다. 소개자 성함: "] : []),
    ...(result.revisitSavings ? ["결제 전 재방문 혜택의 사용 기한과 적용 가능 여부를 확인 부탁드립니다."] : []),
    "예상 결제액(부가세 포함): " + formatPrice(result.gross),
    "예약자명 / 연락처: ",
    ...(crew ? ["함께 사용할 기종 (선택): ", "홍대 수령 시간과 출고 구성품, 예약 가능 여부와 최종 견적을 부탁드립니다."] :
      ["예약 가능 여부와 최종 견적을 부탁드립니다."]),
  ].join("\n");
}

const key = "village-quote-v1";
let current = emptyQuote;
try { current = cleanQuote(JSON.parse(window.sessionStorage.getItem(key) || "null")); } catch { /* 탭 저장 제한 */ }
const listeners = new Set<() => void>();
function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}
export function useQuote() {
  return useSyncExternalStore(subscribe, () => current, () => emptyQuote);
}
export function updateQuote(change: Partial<Quote>) {
  current = cleanQuote({ ...current, ...change });
  try { window.sessionStorage.setItem(key, JSON.stringify(current)); } catch { /* 현재 화면에서는 계속 사용 */ }
  listeners.forEach(cb => cb());
}
export function setQuantity(product: Product, qty: number) {
  updateQuote({ items: { ...current.items, [product.id]: qty } });
}
