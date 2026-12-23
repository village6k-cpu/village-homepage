import { Link } from "wouter";
import { products, formatPrice } from "@/lib/products";
import { friendUrl, inquiryUrl } from "@/lib/rental";

// 원본의 여백 차이를 고려해 같은 높이의 영역 안에서만 사진 크기를 조절한다.
const picks = [
  { id: 71, name: "FX3 바디 세트", frame: "h-[90%]" },
  { id: 70, name: "A7S3 바디 세트", frame: "h-full" },
  { id: 21, name: "AX-700 캠코더", frame: "h-full" },
  { id: 73, name: "FX6 바디 세트", frame: "h-[85%]" },
] as const;

export default function RentalHero() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-tag-dark text-white">
        <img src="/images/fx3-shoot.jpg" alt="" fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[25%_center] sm:object-[center_94%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/80 via-black/60 to-black/20 sm:via-black/40 sm:to-transparent" />
        <div className="mx-auto flex max-w-[1920px] flex-col items-start px-6 py-10 min-[360px]:px-8 md:px-20 md:py-14 lg:py-16">
          <Link href="/location" className="text-sm font-medium text-white/90 hover:underline underline-offset-4">
            홍대입구역 1번 출구 도보 3분
          </Link>
          <h1 className="mt-2 text-[clamp(1.55rem,7.5vw,2rem)] font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
            카메라·촬영장비 렌탈
          </h1>
          <Link href="/discount" className="mt-2 flex items-center text-xs min-[360px]:text-[13px] text-white/90 hover:underline underline-offset-4 sm:text-base">
            학생 30% · 사업자 20% · 장기 최대 50% 할인
            <span className="material-symbols-outlined !text-lg" aria-hidden="true">chevron_right</span>
          </Link>
          <div data-rental-actions className="mt-7 flex items-center gap-5 text-sm font-medium md:mt-9 md:gap-7 md:text-base">
            <a href={inquiryUrl} target="_blank" rel="noopener noreferrer"
              className="rounded-lg bg-accent px-5 py-3 transition-colors hover:bg-accent-dark md:px-7 md:py-3.5">
              카톡으로 견적 문의
            </a>
            <a href={friendUrl} target="_blank" rel="noopener noreferrer"
              className="py-3 underline decoration-white/60 underline-offset-[6px] hover:decoration-white">
              채널 추가
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="popular-cameras" className="mx-auto max-w-[1920px] px-6 pt-8 min-[360px]:px-8 md:px-20 md:pt-10">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-2">
          <h2 id="popular-cameras" className="text-xl font-bold min-[360px]:text-2xl md:text-3xl">많이 찾는 카메라</h2>
          <span className="text-xs text-text-secondary sm:text-sm">24시간 기본 대여료</span>
        </div>
        <div className="accent-line" />
        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 border-b border-divider pb-8 sm:grid-cols-4 sm:gap-6 md:pb-10">
          {picks.map(({ id, name, frame }) => {
            const camera = products.find(p => p.id === id);
            if (!camera) return null;
            return (
              <Link key={id} href={`/product/${id}`} className="group min-w-0 text-center">
                <div className="flex h-24 items-center justify-center sm:h-28 lg:h-36 xl:h-40">
                  <img src={camera.image} alt=""
                    className={`w-full object-contain mix-blend-multiply motion-safe:transition-transform motion-safe:group-hover:scale-105 ${frame}`} />
                </div>
                <h3 className="mt-1 text-[15px] font-bold group-hover:text-accent md:text-lg">{name}</h3>
                <p className="text-sm text-text-secondary md:text-base">{formatPrice(camera.priceDay)}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
