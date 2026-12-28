// VILLAGE. — Discount Page (/discount)
// 대시보드 랜딩페이지 discount.html → React 1:1 변환
// 카테고리 탭 → 장비 드롭다운 → 기본 할인 칩 → 장기 칩 → 추가 칩 → 결과 카드

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { newCustomerBenefit, referrerBenefit, referralDetails } from "@/lib/referral";
import { products, categories } from "@/lib/products";
import { rentalTerms, updateQuote, useQuote } from "@/lib/quote";
import { inquiryUrl, trackAction } from "@/lib/rental";
import { Link } from "wouter";

const ED = Object.fromEntries(categories.map(category => [category, products
  .filter(product => product.category === category && product.tag !== "입고예정")
  .map(product => ({ id: product.id, n: product.name, p: product.priceDay }))]));
const BD = [
  { n: '학생 30%', r: 0.3 },
  { n: '개인사업자/프리랜서 20%', r: 0.2 },
  { n: '없음', r: 0 },
];
const LT = rentalTerms.map(t => ({ n: t.rate ? t.label + " " + t.rate + "%" : "없음", r: t.rate/100 }));
const EX = [
  { n: '3회 쿠폰 5%', r: 0.05 },
  { n: '10회 쿠폰 10%', r: 0.1 },
  { n: '소개 리워드 5%', r: 0.05 },
];

export default function Discount() {
  const quote = useQuote();
  const [selCat, setSelCat] = useState<string | null>(null);
  const [selEq, setSelEq] = useState<number | null>(null);
  const [selBase, setSelBase] = useState<number | null>(null);
  const [selLt, setSelLt] = useState<number | null>(null);
  const [referrer, setReferrer] = useState(false);
  const [selEx, setSelEx] = useState<Set<number>>(new Set());

  const toggleEx = (i: number) => {
    const next = new Set(selEx);
    if (next.has(i)) next.delete(i);
    else {
      if (i < 2) next.delete(1 - i);
      next.add(i);
    }
    setSelEx(next);
  };

  // 계산
  const eq = selCat && selEq !== null ? ED[selCat][selEq] : null;
  let finalPrice = eq ? eq.p : 0;
  const names: string[] = [];
  if (eq) {
    if (selBase !== null && BD[selBase].r > 0) { finalPrice *= (1 - BD[selBase].r); names.push(BD[selBase].n); }
    if (selLt !== null && LT[selLt].r > 0) { finalPrice *= (1 - LT[selLt].r); names.push(LT[selLt].n); }
    selEx.forEach(i => { finalPrice *= (1 - EX[i].r); names.push(EX[i].n); });
    finalPrice = Math.round(finalPrice);
  }
  const savings = eq ? eq.p - finalPrice : 0;
  const pct = eq && eq.p > 0 ? ((1 - finalPrice / eq.p) * 100).toFixed(1) : "0";

  return (
    <div className="bg-bg-primary text-text-primary">
      <Header />
      <main className="pt-20">

        {/* Hero */}
        <div className="py-14 md:py-20 text-center border-b border-divider px-6">
          <div className="text-[11px] tracking-[0.25em] font-medium text-text-muted uppercase">Camera Village</div>
          <h1 className="text-4xl md:text-5xl font-bold mt-4 tracking-tight leading-[1.1]">
            빌리지 할인이<br /><span className="text-accent">더 커졌습니다</span>
          </h1>
          <div className="text-sm md:text-base mt-3 text-text-muted">전부 중복 적용 · 보증금 없음 · 선결제 없음</div>
          {/* 카테고리 라벨 — 단색 통일된 outline chip (5색 무지개 X) */}
          <div className="flex flex-wrap gap-1.5 justify-center mt-5 max-w-md mx-auto">
            <span className="px-3 py-1 rounded-md text-xs font-medium border border-divider bg-white text-text-secondary">학생 30%</span>
            <span className="px-3 py-1 rounded-md text-xs font-medium border border-divider bg-white text-text-secondary">사업자 20%</span>
            <span className="px-3 py-1 rounded-md text-xs font-medium border border-divider bg-white text-text-secondary">3/10 쿠폰</span>
            <span className="px-3 py-1 rounded-md text-xs font-medium border border-divider bg-white text-text-secondary">소개 리워드</span>
            <span className="px-3 py-1 rounded-md text-xs font-medium border border-divider bg-white text-text-secondary">히든 할인</span>
          </div>
        </div>

        {/* 01 기본 할인 */}
        <Section num="01" numColor="text-orange-500" title="기본 할인" sub="학생 또는 사업자, 택1">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <StatCard label="학생" value="30%" color="#D4A017" note="학생증 제시" />
            <StatCard label="개인사업자 / 프리랜서" value="20%" color="#D4A017" note="사업자등록증 또는 증빙" />
          </div>
          <InfoBox items={["전 장비 적용 (시네마 장비 포함)", "장기·쿠폰·소개 할인과 중복 가능"]} />
        </Section>

        {/* 02 장기 */}
        <Section num="02" numColor="text-orange-500" title="장기 대여 할인" sub="기본 할인과 중복 적용">
          <table className="w-full text-sm">
            <tbody>
              {[["2일", "10%"], ["3~5일", "20%"], ["6~9일", "35%"], ["10~14일", "40%"], ["15~19일", "45%"], ["20일~", "50%"]].map(([label, rate]) => (
                <tr key={label} style={{ borderBottom: "1px solid #DEDBD5" }}>
                  <td className="py-2.5 px-3" style={{ color: "#999999" }}>{label}</td>
                  <td className="py-2.5 px-3 text-right font-bold font-headline" style={{ color: "#E8593C" }}>{rate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        {/* 03 쿠폰 */}
        <Section num="03" numColor="text-blue-500" title="3/10 쿠폰" sub="이용할수록 추가 할인 자동 발급">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <StatCard label="3회 이용" value="5%" color="#3B82F6" note="쿠폰 자동 발급" />
            <StatCard label="10회 이용" value="10%" color="#3B82F6" note="쿠폰 자동 발급" />
          </div>
          <AccentBox color="blue" title="기본 할인과 중복 적용" desc="유효기간 2개월 · 학생/사업자/장기 할인 위에 추가로 적용" />
        </Section>

        {/* 04 소개 */}
        <Section num="04" numColor="text-emerald-500" title="소개 할인 5%" sub="소개받은 분과 소개한 분의 할인 횟수가 달라요.">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <StatCard label="소개받은 신규 고객" value="5%" color="#22C55E" note="첫 대여 1회만" />
            <StatCard label="소개한 분" value="5%" color="#22C55E" note="신규 고객을 소개할 때마다" />
          </div>
          <AccentBox color="green" title="기본 할인과 중복 적용" desc={referralDetails} />
        </Section>

        {/* 05 히든 할인 */}
        <Section num="05 — BONUS" numColor="text-purple-500" title="히든 할인" sub="위 할인이 전부가 아닙니다">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <StatCard label="단골 고객" value="추가 할인" color="#A855F7" note="이용 내역에 따라" small />
            <StatCard label="제휴업체" value="별도 협의" color="#A855F7" note="정기 이용 시" small />
          </div>
          <AccentBox color="purple" title="별도 문의" desc="카카오톡으로 문의하시면 상황에 맞게 안내드려요" />
        </Section>

        {/* 예시 */}
        <Section num="EXAMPLE" numColor="text-orange-500" title="할인은 중복됩니다" sub="학생·사업자 할인에 장기 할인과 쿠폰, 소개 할인 중복 적용">
          <CalcExample
            label="FX3 · 학생 + 10회 쿠폰"
            original={50000}
            tags={[{ n: "학생 30%", c: "orange" }, { n: "10회 쿠폰", c: "blue" }]}
            result={31500} pct="-37%"
          />
          <CalcExample
            label="FX3 · 학생 + 6~9일 장기 + 소개"
            original={50000}
            tags={[{ n: "학생", c: "orange" }, { n: "장기 35%", c: "orange" }, { n: "소개 5%", c: "green" }]}
            result={21613} pct="-56.8%"
          />
        </Section>

        {/* === 할인 계산기 === */}
        <div className="px-6 py-8 max-w-xl mx-auto" style={{ borderTop: "1px solid #DEDBD5" }}>
          <div className="text-[11px] tracking-[0.15em] font-semibold text-text-muted mb-2 uppercase">Calculator</div>
          <div className="text-2xl font-bold mb-1 font-headline">내 할인 직접 계산</div>
          <div className="text-sm mb-5" style={{ color: "#999999" }}>장비 선택 → 할인 적용 → 최종 가격 확인</div>

          {/* 카테고리 탭 */}
          <div className="text-xs mb-1.5" style={{ color: "#999999" }}>장비 카테고리</div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 mb-4" style={{ scrollbarWidth: "none" }}>
            {Object.keys(ED).map((c) => (
              <button key={c} onClick={() => { setSelCat(c); setSelEq(null); }}
                className={`px-3.5 py-2 rounded-lg text-xs whitespace-nowrap transition-all font-medium ${
                  selCat === c
                    ? "bg-accent text-white font-semibold"
                    : "bg-bg-primary border border-divider text-text-muted"
                }`}>
                {c}
              </button>
            ))}
          </div>

          {/* 장비 선택 */}
          <div className="text-xs mb-1.5" style={{ color: "#999999" }}>장비 선택</div>
          <div className="relative mb-4">
            <select
              value={selEq ?? ""}
              onChange={(e) => setSelEq(e.target.value !== "" ? parseInt(e.target.value) : null)}
              className="w-full py-3 px-3.5 pr-9 bg-bg-primary border border-divider rounded-lg text-sm appearance-none focus:outline-none focus:border-accent"
            >
              {!selCat ? (
                <option value="">카테고리를 먼저 선택하세요</option>
              ) : (
                <>
                  <option value="">장비를 선택하세요</option>
                  {ED[selCat].map((e, i) => (
                    <option key={i} value={i}>{e.n}  ·  ₩{e.p.toLocaleString()}/일</option>
                  ))}
                </>
              )}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none" style={{ color: "#999999" }}>▼</div>
          </div>

          {/* 기본 할인 (택1) */}
          <div className="text-xs mb-1.5" style={{ color: "#999999" }}>기본 할인 (택1)</div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {BD.map((d, i) => (
              <button key={i} onClick={() => setSelBase(selBase === i ? null : i)}
                className={`px-3 py-2 rounded-md text-xs transition-colors border ${
                  selBase === i
                    ? "bg-text-primary text-white border-text-primary font-medium"
                    : "bg-bg-primary border-divider text-text-secondary hover:border-text-primary hover:text-text-primary"
                }`}>
                {d.n}
              </button>
            ))}
          </div>

          {/* 장기 대여 (택1) */}
          <div className="text-xs mb-1.5" style={{ color: "#999999" }}>장기 대여 (택1)</div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {LT.map((d, i) => (
              <button key={i} onClick={() => setSelLt(selLt === i ? null : i)}
                className={`px-3 py-2 rounded-md text-xs transition-colors border ${
                  selLt === i
                    ? "bg-text-primary text-white border-text-primary font-medium"
                    : "bg-bg-primary border-divider text-text-secondary hover:border-text-primary hover:text-text-primary"
                }`}>
                {d.n}
              </button>
            ))}
          </div>

          {/* 추가 할인 (쿠폰 1장과 소개 할인 중복 선택 가능) */}
          <div className="text-xs mb-1.5" style={{ color: "#999999" }}>추가 할인 (쿠폰 1장과 소개 할인 중복 선택 가능)</div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {EX.map((d, i) => (
              <button key={i} onClick={() => toggleEx(i)}
                className={`px-3 py-2 rounded-md text-xs transition-colors border ${
                  selEx.has(i)
                    ? "bg-accent/10 text-accent border-accent font-medium"
                    : "bg-bg-primary border-divider text-text-secondary hover:border-text-primary hover:text-text-primary"
                }`}>
                {d.n}
              </button>
            ))}
          </div>

          {selEx.has(2) && <fieldset className="mb-3 space-y-2 text-sm text-text-secondary">
            <legend className="sr-only">소개 할인 대상</legend>
            {[newCustomerBenefit, referrerBenefit].map((text, i) => (
              <label key={text} className="flex items-center gap-2 break-keep">
                <input type="radio" name="referral" className="h-4 w-4 shrink-0 accent-accent"
                  checked={referrer === (i === 1)} onChange={() => setReferrer(i === 1)} />
                {text}
              </label>
            ))}
          </fieldset>}

          {/* 결과 카드 — 가운데 정렬 + 큰 가격 강조 */}
          <div className="rounded-lg p-5 text-center mt-4 min-h-[80px] bg-white border border-divider">
            {eq ? (
              <>
                <div className="text-xs mb-1.5 text-text-muted">{eq.n}</div>
                {savings > 0 ? (
                  <>
                    <div className="text-sm line-through font-headline text-text-muted tabular-nums">₩{eq.p.toLocaleString()}</div>
                    <div className="text-4xl font-bold font-headline tracking-tight my-1 tabular-nums" style={{ color: "#E8593C" }}>
                      ₩{finalPrice.toLocaleString()}
                    </div>
                    <div className="inline-block text-sm font-bold text-accent tabular-nums">−{pct}%</div>
                    <div className="mt-3 pt-3 text-xs text-text-secondary border-t border-divider">
                      <strong className="text-text-primary">₩{savings.toLocaleString()}</strong> 절약
                      {names.length > 0 && <span className="text-text-muted"> · {names.join(" · ")}</span>}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-4xl font-bold font-headline tracking-tight my-1 tabular-nums text-text-primary">
                      ₩{eq.p.toLocaleString()}
                    </div>
                    <div className="text-xs text-text-muted">정가 · 할인을 선택해보세요</div>
                  </>
                )}
              </>
            ) : (
              <div className="py-4 text-sm text-text-muted">장비와 할인을 선택해보세요</div>
            )}
          </div>
          {eq && <div className="mt-3 text-center">
            <p className="mb-3 text-xs text-text-secondary">1일 대여료 기준 · 부가세 별도</p>
            {selEx.has(2) && selEx.size > 1 && <p className="mb-3 break-keep text-xs leading-relaxed text-text-secondary">
              쿠폰과 소개 할인을 함께 적용한 예상 금액입니다. 최종 할인은 상담 시 확인해 주세요.
            </p>}
            <Link href="/quote" className="block rounded-lg bg-tag-dark p-3 text-sm font-bold text-white" onClick={() => {
              const isEmpty = !Object.keys(quote.items).length;
              const settings = isEmpty ? {
                days: rentalTerms[selLt ?? 0].days, start: "", end: "",
                base: Math.round(BD[selBase ?? 2].r * 100),
                coupon: selEx.has(0) ? 5 : selEx.has(1) ? 10 : 0, referral: selEx.has(2), referrer: selEx.has(2) && referrer,
              } : {};
              if (!quote.items[eq.id]) {
                updateQuote({ ...settings, items: { ...quote.items, [eq.id]: 1 } });
                trackAction("QuoteAdd");
              }
            }}>
              {quote.items[eq.id] ? "담은 견적 보기" : Object.keys(quote.items).length ? "기존 견적에 장비만 추가" : rentalTerms[selLt ?? 0].days + "일 기준으로 견적 담기"}
            </Link>
          </div>}
        </div>

        {/* Perks */}
        <div className="px-6 mb-6 max-w-xl mx-auto">
          <div className="bg-white border border-divider rounded-lg p-4">
            <div className="text-[11px] tracking-[0.15em] font-semibold uppercase text-text-muted mb-2.5">기본 포함</div>
            <div className="space-y-1.5">
              {["배터리 3~4개 (₩20,000~40,000 상당)", "SD카드 2~3장 (₩15,000~30,000 상당)", "보증금 없음 · 선결제 없음", "카카오톡 간편 예약", "홍대입구역 도보 3분"].map((item) => (
                <div key={item} className="flex items-start gap-2 text-xs text-text-secondary">
                  <span className="text-accent mt-0.5 flex-shrink-0">•</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA — 카카오톡 예약 */}
        <div className="px-6 mb-8 max-w-xl mx-auto">
          <a href={inquiryUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 w-full py-3.5 bg-[#FAE100] text-[#3C1E1E] font-bold text-center rounded-lg text-base hover:bg-[#E6D000] active:scale-[0.98] transition-all">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#3C1E1E">
              <path d="M12 3C6.48 3 2 6.58 2 10.9c0 2.78 1.86 5.22 4.65 6.6-.15.56-.96 3.6-.99 3.83 0 0-.02.17.09.23.11.07.24.01.24.01.32-.04 3.7-2.44 4.28-2.86.55.08 1.13.12 1.73.12 5.52 0 10-3.58 10-7.93C22 6.58 17.52 3 12 3z"/>
            </svg>
            카톡으로 예약 문의
          </a>
        </div>

      </main>
      <Footer />
    </div>
  );
}

// --- Sub Components ---

function Section({ num, title, sub, children }: { num: string; numColor?: string; title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="px-6 py-8 max-w-xl mx-auto" style={{ borderBottom: "1px solid #DEDBD5" }}>
      <div className="text-[11px] tracking-[0.15em] font-semibold mb-2 text-text-muted uppercase">{num}</div>
      <div className="text-2xl font-bold mb-1 font-headline">{title}</div>
      <div className="text-sm mb-5" style={{ color: "#999999" }}>{sub}</div>
      {children}
    </div>
  );
}

function StatCard({ label, value, color, note, small }: { label: string; value: string; color: string; note?: string; small?: boolean }) {
  return (
    <div className="bg-white border border-divider rounded-lg p-4 text-center">
      <div className="text-xs mb-1.5 text-text-muted">{label}</div>
      <div className={`font-bold font-headline tracking-tight ${small ? "text-xl" : "text-3xl"}`} style={{ color }}>{value}</div>
      {note && <div className="break-keep text-xs mt-1.5 text-text-secondary">{note}</div>}
    </div>
  );
}

function InfoBox({ items }: { items: string[] }) {
  return (
    <div className="bg-bg-primary border border-divider rounded-lg p-4">
      {items.map((item) => (
        <div key={item} className="flex items-start gap-2 text-sm py-1" style={{ color: "#666666" }}>
          <span className="text-text-muted mt-0.5">·</span>
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}

function AccentBox({ title, desc }: { color?: string; title: string; desc: string }) {
  // 다색 (blue/green/purple) → 옅은 회색 박스로 통일. 박스 형식은 유지.
  return (
    <div className="rounded-lg p-3.5 bg-bg-primary border border-divider">
      <div className="font-bold text-sm text-text-primary mb-1">{title}</div>
      <div className="text-xs text-text-muted leading-relaxed">{desc}</div>
    </div>
  );
}

function CalcExample({ label, original, tags, result, pct }: { label: string; original: number; tags: { n: string; c: string }[]; result: number; pct: string }) {
  return (
    <div className="bg-bg-primary border border-divider rounded-lg p-4 mb-2.5">
      <div className="text-xs mb-2.5" style={{ color: "#999999" }}>{label}</div>
      <div className="flex items-center gap-1.5 flex-wrap text-sm text-text-muted">
        <span className="line-through tabular-nums">₩{original.toLocaleString()}</span>
        {tags.map((t, i) => (
          <span key={i}>
            <span className="text-text-muted mx-0.5">×</span>
            <span className="text-text-secondary">{t.n}</span>
          </span>
        ))}
      </div>
      <div className="text-2xl font-bold font-headline tracking-tight mt-2 tabular-nums" style={{ color: "#E8593C" }}>
        ₩{result.toLocaleString()} <span className="text-sm font-semibold text-accent ml-1">{pct}</span>
      </div>
    </div>
  );
}
