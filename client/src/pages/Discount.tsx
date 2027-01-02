import { useState } from "react";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductImage from "@/components/ProductImage";
import { newCustomerBenefit, referrerBenefit, referralDetails } from "@/lib/referral";
import { products, categories, formatPrice, splitProductTitle } from "@/lib/products";
import { emptyQuote, estimate, rentalTerms, revisitTerms, revisitUse, updateQuote, useQuote } from "@/lib/quote";
import { inquiryUrl, trackAction } from "@/lib/rental";

const available = products.filter(product => product.tag !== "입고예정");
const groups = categories.map(category => ({
  category, items: available.filter(product => product.category === category),
})).filter(group => group.items.length);
const initialProduct = available.find(product => product.id === 71) ?? available[0];
const baseOptions = [
  { value: 0, label: "일반" },
  { value: 30, label: "학생 30%" },
  { value: 20, label: "개인사업자·프리랜서 20%" },
];
const extraOptions = [
  { value: "none", label: "없음" },
  { value: "revisit", label: "재방문 10%" },
  { value: "referral", label: "소개 5%" },
] as const;

const selectStyle = "block min-h-12 w-full min-w-0 truncate rounded-lg border border-divider bg-white px-2 text-base focus:border-accent";
const stepStyle = "grid size-11 place-items-center disabled:text-text-muted/50 hover:enabled:text-accent";

function Choices<T extends string | number>({ title, options, selected, onSelect, columns = "grid-cols-3" }: {
  columns?: string;
  title: string;
  options: readonly { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-bold">{title}</legend>
      <div className={`grid gap-1.5 sm:gap-2 ${columns}`}>
        {options.map(({ value, label }) => (
          <button key={value} type="button" aria-pressed={value === selected} onClick={() => onSelect(value)}
            className="min-h-11 rounded-lg border border-divider bg-white text-[13px] font-medium hover:border-text-secondary aria-pressed:border-tag-dark aria-pressed:bg-tag-dark aria-pressed:font-semibold aria-pressed:text-white min-[360px]:text-sm sm:text-base">
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Discount() {
  const quote = useQuote();
  const [product, setProduct] = useState(initialProduct);
  const [dayInput, setDayInput] = useState("1");
  const days = Number(dayInput) || 1;
  const [base, setBase] = useState(0);
  const [extra, setExtra] = useState<typeof extraOptions[number]["value"]>("none");
  const [referrer, setReferrer] = useState(false);
  const settings = {
    days, base, revisit: extra === "revisit", referral: extra === "referral",
    referrer: extra === "referral" && referrer,
  };
  const { gross, originalGross, long, revisitSavings } = estimate({
    ...emptyQuote, ...settings, items: { [product.id]: 1 },
  });
  const savings = originalGross - gross;
  const pct = originalGross ? Number((savings / originalGross * 100).toFixed(1)) : 0;
  const isEmpty = !Object.keys(quote.items).length;
  const inQuote = !!quote.items[product.id];

  function addToQuote() {
    if (inQuote) return;
    updateQuote({
      ...(isEmpty ? { ...settings, start: "", end: "" } : {}),
      items: { ...quote.items, [product.id]: 1 },
    });
    trackAction("QuoteAdd");
  }

  return (
    <div className="bg-bg-primary text-text-primary">
      <Header />
      <main className="mx-auto max-w-6xl break-keep px-4 pb-20 pt-26 min-[370px]:px-5 sm:px-8 sm:pt-32">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">할인 계산기</h1>
          <a href="#conditions" className="py-2 text-sm font-medium text-text-secondary hover:text-accent">
            할인 조건 보기 <ChevronDown className="inline" size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="accent-line mb-5 mt-2 sm:mb-8" />
        <div data-rental-actions className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16">
          <section aria-label="대여 조건" className="min-w-0 space-y-4 sm:space-y-6">
            <div>
              <h2 className="mb-2 font-bold">장비 선택</h2>
              <div className="grid min-w-0 gap-2 min-[370px]:grid-cols-[7.5rem_minmax(0,1fr)] sm:grid-cols-[10rem_minmax(0,1fr)]">
                <select aria-label="장비 카테고리" className={selectStyle} value={product.category}
                  onChange={event => setProduct(groups[event.target.selectedIndex].items[0])}>
                  {groups.map(group => <option key={group.category}>{group.category}</option>)}
                </select>
                <select aria-label="장비 선택" className={selectStyle} value={product.id}
                  onChange={event => setProduct(available.find(item => item.id === Number(event.target.value))!)}>
                  {available.filter(item => item.category === product.category).map(item =>
                    <option key={item.id} value={item.id}>{splitProductTitle(item.name)[0]}</option>)}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold">대여 기간</h2>
                <p className={long ? "text-sm font-semibold text-accent-dark" : "text-[13px] text-text-secondary"}>
                  {long ? `장기 할인 ${long}% 적용` : "2일부터 장기 할인"}
                </p>
              </div>
              <div className="flex items-center rounded-lg border border-divider bg-white">
                <button type="button" aria-label="대여 일수 줄이기" className={stepStyle} disabled={days <= 1} onClick={() => setDayInput(String(days - 1))}><Minus size={17} /></button>
                <label className="flex min-w-14 items-center justify-center font-semibold tabular-nums">
                  <input aria-label="대여 일수" inputMode="numeric" value={dayInput} className="w-9 text-center"
                    onChange={event => {
                      const value = event.target.value;
                      if (/^\d{0,3}$/.test(value)) setDayInput(value);
                    }}
                    onBlur={() => setDayInput(String(days))} />
                  일
                </label>
                <button type="button" aria-label="대여 일수 늘리기" className={stepStyle} disabled={days >= 999} onClick={() => setDayInput(String(days + 1))}><Plus size={17} /></button>
              </div>
            </div>
            <div>
              <Choices title="기본 할인" columns="grid-cols-[1fr_1.4fr_2.7fr] sm:grid-cols-[1fr_1fr_1.7fr]" options={baseOptions} selected={base} onSelect={setBase} />
              {base !== 0 && <p className="mt-2 text-[13px] text-text-secondary">
                {base === 30 ? "학생증을 제시해 주세요." : "개인사업자·프리랜서는 사업자등록증 또는 증빙이 필요해요."}
              </p>}
            </div>
            <div>
              <Choices title="추가 할인" options={extraOptions} selected={extra} onSelect={setExtra} />
              {settings.revisit && <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">
                첫 유료 대여 반납일부터 30일 이내 · 본인 1회 · 최대 2만원<br />
                내 예약에서 지급 여부를 확인해 주세요.
              </p>}
              {settings.referral && <fieldset className="mt-2 text-sm text-text-secondary">
                <legend className="sr-only">소개 할인 대상</legend>
                {[newCustomerBenefit, referrerBenefit].map((text, index) => (
                  <label key={text} className="flex min-h-10 items-center gap-2">
                    <input type="radio" name="referral" className="size-4 shrink-0 accent-accent"
                      checked={referrer === (index === 1)} onChange={() => setReferrer(index === 1)} />
                    {text}
                  </label>
                ))}
              </fieldset>}
            </div>
          </section>

          <aside aria-label="계산 결과" className="min-w-0 rounded-2xl bg-white p-4 sm:p-6">
            <div aria-live="polite" className="flex flex-col tabular-nums">
              <div className="flex items-center gap-3 border-divider max-lg:order-last max-lg:border-t max-lg:pt-3 lg:mb-4 lg:border-b lg:pb-4">
                <div className="h-12 w-16 shrink-0 sm:h-16 sm:w-20"><ProductImage product={product} decorative /></div>
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <p className="text-sm font-bold sm:text-base">{product.name}</p>
                  <p className="mt-1 text-[13px] text-text-secondary">{formatPrice(product.priceDay)} × {days}일 · 부가세 별도</p>
                </div>
              </div>
              {savings > 0 && <div className="mb-3 space-y-1 text-sm">
                <p className="flex flex-wrap justify-between gap-x-2 text-text-secondary"><span>할인 전 금액</span>{formatPrice(originalGross)}</p>
                <p className="flex flex-wrap justify-between gap-x-2 font-semibold text-accent-dark"><span>총 할인 {pct}%</span>−{formatPrice(savings)}</p>
                {revisitSavings > 0 && <p className="text-right text-xs text-text-secondary">재방문 할인 {formatPrice(revisitSavings)} 포함</p>}
              </div>}
              <div className="flex flex-wrap items-center justify-between gap-x-2 max-lg:order-first max-lg:mb-3">
                <div><h2 className="font-bold">예상 결제액</h2><p className="text-xs text-text-secondary">부가세 포함</p></div>
                <strong className="text-2xl tracking-tight text-accent min-[370px]:text-3xl">{formatPrice(gross)}</strong>
              </div>
            </div>
            <Link href="/quote" onClick={addToQuote} className="mt-4 block rounded-lg bg-accent px-2 py-3 text-center font-bold text-white hover:bg-accent-dark">
              {inQuote ? "담은 견적 보기" : isEmpty ? "내 견적에 담기" : "기존 견적에 장비만 추가"}
            </Link>
            {!isEmpty && <p className="mt-2 text-center text-xs text-text-secondary">기존 견적의 대여 기간과 할인 조건을 유지해요.</p>}
            <a href={inquiryUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block rounded-lg bg-[#FAE100] py-3 text-center font-bold text-[#3C1E1E] hover:bg-[#E6D000]">카톡으로 예약 문의</a>
          </aside>
        </div>
        <Conditions />
      </main>
      <Footer />
    </div>
  );
}

function Conditions() {
  return (
    <section id="conditions" className="mt-10 scroll-mt-24 border-t border-divider pt-7 sm:mt-14">
      <h2 className="text-xl font-bold sm:text-2xl">할인 조건</h2>
      <p className="mt-2 text-sm text-text-secondary">기본 할인 → 장기 할인 → 추가 할인 순서로 남은 금액에 적용해요.</p>
      <div className="mt-5 grid gap-x-12 lg:grid-cols-2">
        <div>
          <Condition title="기본 할인" rate="학생 30% · 개인사업자·프리랜서 20%">
            <p>시네마 장비를 포함한 전 장비에 적용해요. 학생은 학생증, 개인사업자·프리랜서는 사업자등록증 또는 증빙을 제시해 주세요. 두 혜택 중 하나를 선택할 수 있어요.</p>
          </Condition>
          <Condition title="장기 대여" rate="최대 50%">
            <dl className="grid grid-cols-2 gap-x-5 gap-y-2">
              {rentalTerms.filter(term => term.rate).map(term => (
                <div key={term.days} className="flex justify-between">
                  <dt>{term.label}</dt><dd className="font-semibold text-text-primary">{term.rate}%</dd>
                </div>
              ))}
            </dl>
          </Condition>
        </div>
        <div>
          <Condition title="첫 대여 후 재방문" rate="10% · 최대 2만원">
            <p>{revisitTerms}</p><p>{revisitUse}</p>
            <div className="space-y-1 rounded-lg bg-white p-3">
              <h3 className="font-semibold text-text-primary">재방문 할인 예시 · 부가세 포함</h3>
              <p>FX3 바디 1일 · 학생 30% + 재방문 10%<br />55,000원 → <strong>34,650원</strong></p>
              <p>30만원 대여 시 한도 적용 → <strong>280,000원</strong></p>
            </div>
          </Condition>
          <Condition title="소개 할인" rate="5%">
            <p>{newCustomerBenefit}<br />{referrerBenefit}</p><p>{referralDetails}</p>
          </Condition>
          <Condition title="히든 할인" rate="별도 문의">
            <p>단골 고객은 이용 내역에 따라 추가 할인을 받을 수 있어요. 제휴업체의 정기 대여는 카카오톡으로 문의해 주세요.</p>
          </Condition>
        </div>
      </div>
      <p className="mt-6 text-sm text-text-secondary">보증금·선결제 없이 카카오톡으로 예약하세요. 홍대입구역 1번 출구에서 도보 3분입니다.</p>
    </section>
  );
}

function Condition({ title, rate, children }: { title: string; rate: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-divider">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-1 py-4 font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span className="flex items-center gap-1 text-sm text-accent-dark">{rate}<ChevronDown size={16} className="text-text-secondary group-open:rotate-180" aria-hidden="true" /></span>
      </summary>
      <div className="space-y-3 pb-5 text-sm leading-relaxed text-text-secondary">{children}</div>
    </details>
  );
}
