import { Link } from "wouter";
import { products, dailyDiscounts, formatPrice } from "@/lib/products";

// 원본의 여백 차이를 고려해 같은 높이의 영역 안에서만 사진 크기를 조절한다.
const picks = [
  { id: 71, name: "FX3 바디 세트", frame: "h-[90%]" },
  { id: 70, name: "A7S3 바디 세트", frame: "h-full" },
  { id: 21, name: "AX-700 캠코더", frame: "h-full" },
  { id: 73, name: "FX6 바디 세트", frame: "h-[85%]" },
] as const;

export default function PopularCameras() {
  return (
    <section aria-labelledby="popular-cameras" className="mx-auto max-w-[1920px] px-6 pt-8 min-[360px]:px-8 md:px-20 md:pt-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-2">
        <h2 id="popular-cameras" className="text-xl font-bold min-[360px]:text-2xl md:text-3xl">많이 찾는 카메라</h2>
        <span className="text-xs text-text-secondary sm:text-sm">24시간 기준 · 부가세 별도</span>
      </div>
      <div className="accent-line" />
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 border-b border-divider pb-8 sm:grid-cols-4 sm:gap-6 md:pb-10">
        {picks.map(({ id, name, frame }) => {
          const camera = products.find(p => p.id === id);
          if (!camera) return null;
          const prices = dailyDiscounts(camera.priceDay);
          return (
            <Link key={id} href={`/product/${id}`} className="group min-w-0 text-center">
              <div className="flex h-24 items-center justify-center sm:h-28 lg:h-36 xl:h-40">
                <img src={camera.image} alt=""
                  className={`w-full object-contain mix-blend-multiply motion-safe:transition-transform motion-safe:group-hover:scale-105 ${frame}`} />
              </div>
              <h3 className="mt-1 text-[15px] font-bold group-hover:text-accent md:text-lg">{name}</h3>
              <div className="mt-1 tabular-nums">
                <del className="text-xs text-text-muted md:text-sm">
                  <span className="sr-only">기본가 </span>{formatPrice(camera.priceDay)}
                </del>
                <p className="flex flex-wrap items-baseline justify-center gap-x-1.5 text-accent">
                  <span className="whitespace-nowrap text-xs font-semibold md:text-sm">학생 30%</span>
                  <strong className="whitespace-nowrap text-xl md:text-2xl">{formatPrice(prices.student)}</strong>
                </p>
                <p className="mt-0.5 flex flex-wrap items-baseline justify-center gap-x-1.5 text-text-secondary">
                  <span className="whitespace-nowrap text-[11px] md:text-xs">사업자·프리랜서 20%</span>
                  <span className="whitespace-nowrap text-sm font-semibold text-text-primary md:text-base">{formatPrice(prices.business)}</span>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
