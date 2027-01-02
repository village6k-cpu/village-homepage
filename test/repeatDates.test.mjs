import assert from "node:assert/strict";
import test from "node:test";
import { estimate, emptyQuote, quoteText } from "../client/src/lib/quote.ts";
import { repeatEstimate } from "../client/src/lib/repeatDates.ts";

const date = day => "2027-01-" + String(day).padStart(2, "0") + "T12:00";
const session = (first, last) => ({ start: date(first), end: date(last) });
const q = { ...emptyQuote, items: { 21: 1 }, ...session(3, 4) };

test("기본 견적은 추가 기간이 없으면 그대로 사용", () => {
  for (const quote of [emptyQuote, q]) {
    assert.deepEqual(repeatEstimate(quote, []), { error: "", append: "", total: null });
  }
});

test("날짜순으로 추가 표시하고 각 대여에 따로 장기 할인과 부가세 계산", () => {
  const dates = [session(12, 15), session(5, 7)];
  const quote = { ...q, base: 20, revisit: true };
  const { total, append, error } = repeatEstimate(quote, dates);
  assert.equal(error, "");
  assert.equal(total, 23760 + 47520 + 63360);
  assert.match(append, /2회차 +2027-01-05[\s\S]*47,520원[\s\S]*3회차 +2027-01-12[\s\S]*63,360원[\s\S]*134,640원/);
  assert.deepEqual(dates, [session(12, 15), session(5, 7)]);
  assert.equal(quote.revisit, true);
});

test("소개 할인은 첫 일정에서만 반영하고 이전 저장 쿠폰을 합산하지 않는다", () => {
  const referred = { ...q, referral: true, referralCode: "abcde".repeat(4) };
  for (const referrer of [false, true]) {
    assert.equal(repeatEstimate({ ...referred, referrer }, [session(5, 6)]).total, 31350 + 33000);
  }
  const both = { ...referred, coupon: 10 };
  const { total, append } = repeatEstimate(both, [session(5, 6)]);
  assert.equal(total, 31350 + 33000);
  assert.match(append, /64,350원/);
  assert.doesNotMatch(append, /소개 5%까지/);
  assert.equal((quoteText(both, "문의") + append).split(referred.referralCode).length, 2);
});

test("올바른 첫 일정과 별개인 추가 일정만 최대 네 개까지 허용", () => {
  for (const [quote, dates, pattern] of [
    [{ ...q, start: "" }, [session(5, 6)], /첫 일정.*시작/],
    [{ ...q, end: "" }, [session(5, 6)], /첫 일정.*반납/],
    [q, [session(1, 2)], /가장 이른/],
    [q, [session(3, 4)], /겹쳐/],
    [q, [session(7, 8), session(6, 9)], /겹쳐/],
    [q, [session(5, 6), session(5, 6)], /겹쳐/],
    [q, [session(6, 5)], /추가 일정 1.*반납/],
    [q, [session(6, 6)], /반납/],
    [q, [{ start: date(6), end: "2027-02-30T10:00" }], /반납/],
    [q, [session(5, 6), { start: "", end: "" }], /추가 일정 2.*시작/],
    [q, Array(5).fill(session(5, 6)), /4개/],
  ]) {
    const result = repeatEstimate(quote, dates);
    assert.match(result.error, pattern);
    assert.equal(result.total, null);
    assert.equal(result.append, "");
  }
  const extra = [5, 7, 9, 11].map(day => session(day, day + 1));
  assert.equal(repeatEstimate(q, extra).total, estimate(q).gross * 5);
});

test("추가 일정에도 기존 27시간 요금 경계와 변경한 장비 수량 적용", () => {
  const quote = { ...q, items: { 21: 2 } };
  const price = end => repeatEstimate(quote, [{ start: date(5), end }]).total;
  assert.equal(price("2027-01-06T15:00"), 66000 * 2);
  assert.equal(price("2027-01-06T15:01"), 66000 + 118800);
});
