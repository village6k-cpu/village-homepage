import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductImage from "@/components/ProductImage";
import QuoteButton from "@/components/QuoteButton";
import RentalActions from "@/components/RentalActions";
import { camcorders, includedKit } from "@/lib/camcorders";
import { formatPrice } from "@/lib/products";

export default function Camcorder() {
  return <div className="bg-bg-primary text-text-primary">
    <Header />
    <main className="mx-auto min-h-screen max-w-6xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <Link href="/location" className="text-sm font-medium text-accent hover:underline">홍대입구역 1번 출구 도보 3분 →</Link>
      <h1 className="mb-3 mt-3 text-2xl font-bold sm:text-3xl">소니 4K 캠코더 대여</h1>
      <div className="accent-line" />
      <p className="mb-7 mt-5 break-keep text-sm text-text-secondary">{includedKit} · 24시간 기본 대여료 기준, 부가세 별도</p>
      <div className="grid gap-4 md:grid-cols-3">
        {camcorders.map(c => <article key={c.id} className="flex flex-col rounded-2xl bg-bg-card px-5 pt-5">
          <Link href={"/product/" + c.id} className="group flex flex-1 flex-col">
            <div className="flex items-center gap-4 md:block">
              <div className="h-24 w-[36%] shrink-0 md:mb-5 md:h-44 md:w-full md:p-4">
                <ProductImage product={c.product} eager decorative className="transition-transform motion-safe:group-hover:scale-105" />
              </div>
              <div>
                <h2 className="mb-1 text-xl font-bold">소니 {c.name}</h2>
                <strong className="text-xl text-accent">{formatPrice(c.product.priceDay)}</strong>
                <span className="ml-1 text-xs text-text-secondary">/ 24h</span>
              </div>
            </div>
            <p className="mb-1 mt-4 text-sm font-semibold">{c.feature}</p>
            <p className="mb-4 break-keep text-sm leading-relaxed text-text-secondary">{c.use}</p>
            <span className="mb-4 mt-auto text-sm font-semibold group-hover:text-accent">구성품과 할인가 보기 →</span>
          </Link>
          <div className="border-t border-divider py-1"><QuoteButton product={c.product} /></div>
        </article>)}
      </div>
      <section className="mt-9 grid items-start gap-5 border-t border-divider pt-7 md:grid-cols-[1fr_20rem]">
        <div>
          <h2 className="mb-2 text-lg font-bold">팬사인회나 콘서트를 촬영하시나요?</h2>
          <p className="max-w-lg break-keep text-sm leading-6 text-text-secondary">
            행사장에 캠코더 반입과 촬영이 가능한지 먼저 확인해 주세요. 좌석에서 무대까지의 거리와 촬영 시간, 대여 일정을 알려주시면 필요한 줌 배율과 배터리 구성을 안내해 드려요.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-text-secondary">소니 공식 사양
            {camcorders.map(c => <a className="underline underline-offset-4" key={c.id} target="_blank" rel="noopener noreferrer" href={c.specs}>{c.name}</a>)}
          </div>
        </div>
        <RentalActions equipment="소니 4K 캠코더 (기종 상담)" />
      </section>
    </main>
    <Footer />
  </div>;
}
