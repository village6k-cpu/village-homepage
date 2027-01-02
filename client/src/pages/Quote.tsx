import RelatedGear from "@/components/RelatedGear";
import { useState } from "react";
import { Link } from "wouter";
import { Minus, Plus, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductImage from "@/components/ProductImage";
import KitTools, { ListInquiry } from "@/components/KitTools";
import RepeatDates from "@/components/RepeatDates";
import { repeatEstimate } from "@/lib/repeatDates";
import RentalActions from "@/components/RentalActions";
import { newCustomerBenefit, referrerBenefit } from "@/lib/referral";
import { formatPrice, splitProductTitle } from "@/lib/products";
import { crewAd, findEquipment, inquiryHeading, inquiryUrl, trackAction } from "@/lib/rental";
import { estimate, revisitLabel, revisitTerms, revisitUse, quoteText, setQuantity, updateQuote, useQuote } from "@/lib/quote";

const input = "w-full min-w-0 rounded-lg border border-divider bg-white p-3 text-base focus:border-accent";
const control = "grid h-10 w-10 place-items-center hover:text-accent disabled:opacity-30";

function EquipmentPicker() {
  const q = useQuote();
  const [search, setSearch] = useState("");
  const found = findEquipment(search).filter(p => !q.items[p.id] && p.tag !== "입고예정");
  return <div className="my-5">
    <input type="search" className={input} aria-label="견적에 추가할 장비 검색" placeholder="장비 추가 검색   예) FX3, 24-70, RS4"
      value={search} onChange={e => setSearch(e.target.value)} />
    {search.trim() && <div className="mt-2 max-h-64 overflow-auto rounded-lg bg-white px-4">
      {found.length === 0 && <p className="py-4 text-sm text-text-secondary">추가할 장비가 없습니다. 다른 이름으로 검색해 보세요.</p>}
      {found.map(p => <button key={p.id} className="flex w-full items-center gap-2 border-b border-divider py-3 text-left text-sm last:border-0 hover:text-accent"
        onClick={() => { setQuantity(p, 1); trackAction("QuoteAdd"); setSearch(""); }}>
        <span className="flex-1 break-keep">{p.name}</span><span>{formatPrice(p.priceDay)}</span><Plus size={16} />
      </button>)}
    </div>}
  </div>;
}

export default function Quote() {
  const q = useQuote();
  const { rows, daily, days, subtotal, net, gross, revisitSavings, labels, long } = estimate(q);
  const sessions = q.sessions ?? [];
  const series = repeatEstimate(q, sessions);
  const [scheduled, setScheduled] = useState(!!(q.start || q.end || sessions.length));
  const ready = scheduled ? !!(q.start && q.end && days) : !!days;
  const message = quoteText(q, inquiryHeading, crewAd) + series.append;
  return <div className="bg-bg-primary text-text-primary">
    <Header />
    <main className="mx-auto min-h-screen max-w-6xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold sm:text-3xl">내 견적</h1>
        <Link href="/#products" className="text-sm font-medium hover:text-accent">장비 목록으로 →</Link>
      </div>
      <div className="accent-line mt-3 mb-6" />
      <div className="grid gap-x-14 gap-y-6 lg:grid-cols-[1fr_24rem]">
        <section className="min-w-0">
          <h2 className="text-lg font-bold">담은 장비 <span className="text-accent">{rows.length}</span></h2>
          {!rows.length && <p className="mt-4 text-sm text-text-secondary">장비를 검색해 담으면 대여 기간과 할인에 맞춰 금액을 계산해 드려요.</p>}
          {rows.map(({product: p, qty}) => <div key={p.id} className="flex items-center gap-4 border-b border-divider py-4">
            <Link href={"/product/" + p.id} className="h-20 w-20 shrink-0 rounded-xl bg-white p-2 sm:h-24 sm:w-28">
              <ProductImage product={p} />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <Link href={"/product/" + p.id} className="break-keep text-sm font-semibold hover:text-accent sm:text-base">{splitProductTitle(p.name)[0]}</Link>
                <button className="-mr-2 -mt-2 p-2 text-text-secondary hover:text-accent" aria-label={p.name + " 삭제"} onClick={() => setQuantity(p, 0)}><X size={17}/></button>
              </div>
              <p className="text-xs text-text-secondary">{formatPrice(p.priceDay)} / 24시간</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                <div className="flex items-center rounded-lg border border-divider bg-white text-sm">
                  <button aria-label={p.name + " 수량 줄이기"} className={control} disabled={qty <= 1} onClick={() => setQuantity(p, qty-1)}><Minus size={14}/></button>
                  <span className="min-w-5 text-center tabular-nums">{qty}</span>
                  <button aria-label={p.name + " 수량 늘리기"} className={control} disabled={qty >= 999} onClick={() => setQuantity(p, qty+1)}><Plus size={14}/></button>
                </div>
                <strong className="text-sm sm:text-base">{formatPrice(p.priceDay * qty)}</strong>
              </div>
            </div>
          </div>)}
          <KitTools />
          <EquipmentPicker />
          <RelatedGear />
          <Link href="/packages" className="text-sm underline underline-offset-4">촬영별 패키지 보기 →</Link>
          <ListInquiry />
          {!!rows.length && <>
            <div className="mb-3 mt-8 flex items-center justify-between">
              <h2 className="font-bold">대여 기간</h2>
              {!sessions.length && <button className="text-sm text-text-secondary underline underline-offset-4" onClick={() => {
                if (scheduled) updateQuote({start: "", end: "", days: days || q.days});
                setScheduled(!scheduled);
              }}>{scheduled ? "일수만 입력" : "날짜와 시간 입력"}</button>}
            </div>
            {scheduled ? <div className="grid gap-3 text-sm sm:grid-cols-2">
              <label className="min-w-0">대여 시작<input type="datetime-local" className={input + " mt-1 block"} value={q.start} onChange={e => updateQuote({ start:e.target.value })}/></label>
              <label className="min-w-0">반납<input type="datetime-local" className={input + " mt-1 block"} value={q.end} onChange={e => updateQuote({ end:e.target.value })}/></label>
              <p className="sm:col-span-2" role="status">{ready ? "한국 시간 기준 " + days + "일 요금" : q.start && q.end ? "반납은 대여 시작 이후여야 합니다." : "대여 시작과 반납 일시를 모두 입력해 주세요."}</p>
            </div> : <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-divider bg-white">
                <button aria-label="대여 일수 줄이기" className={control} disabled={q.days <= 1} onClick={() => updateQuote({days: q.days-1})}><Minus size={16}/></button>
                <span className="min-w-14 text-center">{q.days}일</span>
                <button aria-label="대여 일수 늘리기" className={control} disabled={q.days >= 999} onClick={() => updateQuote({days: q.days+1})}><Plus size={16}/></button>
              </div>
              {long > 0 && <span className="text-sm font-semibold text-accent">장기 {long}% 적용</span>}
            </div>}
            {scheduled ? <RepeatDates quote={q} sessions={sessions} onChange={dates=>updateQuote({sessions:dates})} /> :
              <button type="button" className="mt-2 min-h-10 text-sm font-medium hover:text-accent" onClick={()=>{
                setScheduled(true);
                updateQuote({sessions:[{start:"", end:""}]});
              }}>+ 여러 촬영일 한 번에 견적 받기</button>}
            <div className="mb-3 mt-8 flex items-center justify-between">
              <h2 className="font-bold">할인 선택</h2>
              <Link className="text-sm text-text-secondary underline underline-offset-4" href="/discount">할인 조건 보기</Link>
            </div>
            <select aria-label="기본 할인" className={input} value={q.base} onChange={e=>updateQuote({base:Number(e.target.value)})}>
              <option value="0">일반</option><option value="30">학생 30%</option><option value="20">개인사업자·프리랜서 20%</option>
            </select>
            <fieldset className="mt-5 space-y-2.5 text-sm">
              <legend className="mb-2 font-semibold">추가 할인 <span className="font-normal text-text-secondary">· 하나만 선택</span></legend>
              {(["none", "revisit", "received", "referred"] as const).map((kind, i) =>
                <label key={kind} className="flex items-center gap-2 break-keep">
                  <input type="radio" name="benefit" className="h-4 w-4 shrink-0 accent-accent"
                    checked={kind === (q.revisit ? "revisit" : q.referral ? q.referrer ? "referred" : "received" : "none")}
                    onChange={() => updateQuote({ revisit: kind === "revisit", referral: kind === "received" || kind === "referred", referrer: kind === "referred" })} />
                  {["해당 없음", revisitLabel + " · 혜택 보유자", newCustomerBenefit, referrerBenefit][i]}
                </label>)}
            </fieldset>
            <p className="mt-2 text-xs leading-relaxed text-text-secondary">
              별도로 발급받은 쿠폰은 <a className="underline underline-offset-2" href={inquiryUrl} target="_blank" rel="noreferrer">카카오톡으로 적용 여부를 확인</a>해 주세요.
            </p>
            {q.revisit && <p className="mt-2 break-keep text-xs leading-relaxed text-text-secondary">
              {revisitTerms} {revisitUse}
            </p>}
            {q.referral && <p className="mt-2 text-xs leading-relaxed text-text-secondary">
              {q.referrer ? "신규 고객의 첫 대여가 확정되면 대여 한 건당 한 번씩 사용할 수 있어요." : q.referralCode ? "소개 코드 " + q.referralCode + " · 복사한 견적에 포함됩니다." : "첫 예약 때 소개자 이름을 알려주세요."}
            </p>}
          </>}
        </section>
        {!!rows.length && <aside className="h-fit min-w-0 rounded-2xl bg-white p-5 sm:p-7 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold">{sessions.length ? "첫 일정 예상 대여료" : "예상 대여료"}</h2>
          {!ready ? <p className="mt-4 text-sm text-text-secondary">일정을 입력하면 견적이 표시됩니다.</p> : <>
            <div aria-live="polite" className="tabular-nums">
              <p className="mt-5 flex justify-between text-sm"><span>{formatPrice(daily)} × {days}일</span>{formatPrice(subtotal)}</p>
              <p className="mt-2 flex justify-between gap-2 text-sm text-text-secondary"><span>{labels}</span><span className="shrink-0">−{formatPrice(subtotal-net)}</span></p>
              <p className="mt-3 flex justify-between text-sm font-semibold"><span>할인 후 대여료</span>{formatPrice(net)}</p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-1 border-t border-divider pt-4">
                <span className="text-sm font-bold">{q.revisit ? "재방문 적용 시 · 부가세 포함" : "부가세 포함"}</span><strong className="text-2xl text-accent">{formatPrice(gross)}</strong>
              </div>
              {revisitSavings > 0 && <p className="mt-2 text-sm text-text-secondary">
                재방문 혜택으로 {formatPrice(revisitSavings)} 절약 · 부가세 포함
              </p>}
            </div>
            <p className="mt-2 break-keep text-xs leading-relaxed text-text-secondary">보유 수량과 할인 자격에 따라 달라질 수 있어요. 예약은 상담 후 확정됩니다.</p>
            {series.error ? <p className="mt-5 text-sm text-accent">{series.error}</p> : <>
              {series.total !== null && <p className="mt-4 flex flex-wrap justify-between gap-2 text-base font-bold">전체 {sessions.length + 1}회 예상액 <span>{formatPrice(series.total)}</span></p>}
              <p className="mb-3 mt-5 break-keep text-sm">아래 버튼을 누른 뒤 카톡 대화창에 붙여넣고{scheduled ? " 보내주세요." : " 일정을 적어 보내주세요."}</p>
              <RentalActions key={message} quote={message} series={!!sessions.length} />
            </>}
          </>}
        </aside>}
      </div>
    </main>
    <Footer />
  </div>;
}
