import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductImage from "@/components/ProductImage";
import QuoteButton from "@/components/QuoteButton";
import RentalActions from "@/components/RentalActions";
import { crewGear, crewIntro, crewTitle, dayPrice } from "@/lib/crew";
import { cameraContents } from "@/lib/cameraContents";
import { formatPrice, splitProductTitle } from "@/lib/products";
import { estimate, quoteText, updateQuote, useQuote } from "@/lib/quote";
import { inquiryHeading } from "@/lib/rental";

export default function Crew() {
  const q = useQuote();
  const { rows, days, gross, labels, combinedGross } = estimate(q);
  // 다회 견적과 쿠폰·소개 중복은 상세 화면에서 회차와 두 금액을 모두 확인한다.
  const simple = !!days && !q.sessions?.length && combinedGross === undefined;
  const message = simple ? quoteText(q, inquiryHeading, true) : "";
  const total = simple ? formatPrice(gross) : "일정·할인 확인";

  return <div className="bg-bg-primary text-text-primary">
    <Header />
    <main className="mx-auto min-h-screen max-w-6xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <h1 className="text-2xl font-bold sm:text-3xl">{crewTitle}</h1>
      <div className="accent-line mb-4 mt-3" />
      <p className="mb-6 break-keep text-sm leading-6 sm:text-base">{crewIntro}</p>
      <div className="grid gap-x-14 gap-y-6 lg:grid-cols-[1fr_22rem]">
        <section className="min-w-0">
          <fieldset className="flex flex-wrap gap-x-4 gap-y-1 text-sm sm:gap-x-6">
            <legend className="sr-only">기본 할인 선택</legend>
            {[[0,"일반"],[20,"개인사업자·프리랜서 20%"],[30,"학생 30%"]].map(([base,label]) =>
              <label key={base} className="flex min-h-10 cursor-pointer items-center gap-1.5">
                <input type="radio" name="base" className="h-4 w-4 accent-accent" checked={q.base === base}
                  onChange={() => updateQuote({base:Number(base)})} />{label}
              </label>)}
          </fieldset>
          <p className="mb-3 break-keep text-xs leading-5 text-text-secondary sm:text-sm">
            24시간 1개 기준 · 부가세 포함 · 할인 시 증빙 필요
          </p>
          {crewGear.map((p,i) => <div key={p.id} className="flex items-center gap-2 border-t border-divider py-4 sm:gap-5">
            <Link href={"/product/" + p.id} className="group flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
              <div className="h-16 w-16 shrink-0 rounded-xl bg-white p-1.5 sm:h-24 sm:w-28 sm:p-2">
                <ProductImage product={p} decorative eager={i < 3} />
              </div>
              <div className="min-w-0 break-keep">
                <h2 className="text-sm font-bold group-hover:text-accent sm:text-base">{splitProductTitle(p.name)[0]}</h2>
                {p.category.startsWith("카메라") && <p className="mt-1 text-xs leading-5 text-text-secondary">{cameraContents(p).replace(/ 포함$/, "")}</p>}
                <p className="mt-1 text-sm font-semibold tabular-nums sm:text-base">{formatPrice(dayPrice(p,q.base))}</p>
              </div>
            </Link>
            <div className="w-24 shrink-0 rounded-xl border border-divider bg-white sm:w-32"><QuoteButton product={p} compact /></div>
          </div>)}
          <div className="flex flex-wrap justify-between gap-4 border-t border-divider pt-5 text-sm underline underline-offset-4">
            <Link href="/#products">전체 장비 보기</Link>
            <Link href="/packages">촬영별 세트 보기 →</Link>
          </div>
        </section>
        <aside className="h-fit min-w-0 break-keep rounded-2xl bg-white p-5 sm:p-7 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold">내 견적</h2>
          {!rows.length ? <p className="mt-3 text-sm leading-6 text-text-secondary">
            장비를 담으면 예상 대여료가 표시됩니다. 장비 이름을 눌러 구성품을 확인하세요.
          </p> : <>
            <ul className="my-4 max-h-40 space-y-2 overflow-y-auto text-sm">
              {rows.map(({product,qty}) => <li key={product.id} className="flex justify-between gap-2">
                {splitProductTitle(product.name)[0]}<span className="shrink-0">× {qty}</span>
              </li>)}
            </ul>
            {simple && <div aria-live="polite" className="border-t border-divider pt-4 text-sm">
              <p className="text-text-secondary">{days}일 · {labels} · 부가세 포함</p>
              <strong className="text-2xl text-accent">{total}</strong>
            </div>}
            <Link href="/quote" className="mt-4 block rounded-xl bg-tag-dark px-2 py-3 text-center text-sm font-bold text-white">일정·수량·할인 조정하기</Link>
            {message && <>
              <p className="mb-3 mt-5 text-sm leading-6">견적을 카톡에 붙여넣고 촬영일과 함께 쓰실 기종을 알려주세요.</p>
              <RentalActions key={message} quote={message} />
            </>}
          </>}
          <p className="mb-2 mt-5 border-t border-divider pt-4 text-sm leading-6 text-text-secondary">
            재고와 출고 구성품, 수령 시간은 카톡으로 확인해 주세요. 상담 후 예약이 확정됩니다.
          </p>
          <Link href="/location" className="text-sm underline underline-offset-4">홍대입구역 1번 출구 도보 3분 →</Link>
        </aside>
      </div>
      {!!rows.length && <div className="fixed inset-x-0 bottom-0 z-40 border-t border-divider bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 lg:hidden">
        <Link href="/quote" className="flex min-h-12 items-center justify-between gap-2 rounded-xl bg-tag-dark px-4 text-sm font-bold text-white">
          <span>{simple ? days+"일 · " : ""}{total}</span><span>견적 확인·문의 →</span>
        </Link>
      </div>}
    </main>
    <Footer />
  </div>;
}
