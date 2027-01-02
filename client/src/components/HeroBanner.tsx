// VILLAGE — Hero Section (코랄 accent, Pretendard)
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "wouter";
import { friendUrl, inquiryUrl } from "@/lib/rental";
import { ChevronLeft, ChevronRight, MapPin, Pause, Play, Radio } from "lucide-react";
import { formatPrice } from "@/lib/products";

const slides = [
  {
    type: "solid" as const,
    title: "할인은 중복 적용됩니다",
    subtitle: "할인된 금액에 다음 할인을 차례로 적용해요.",
    benefits: [
      { label: "학생 30% · 사업자 20%", detail: "두 혜택 중 하나 선택" },
      { label: "장기 최대 50%", detail: "2일 10% · 3~5일 20%" },
      { label: "재방문 10%", detail: "첫 반납일부터 30일 이내\n본인 1회 · 최대 2만원" },
    ],
    cta: "내 할인 계산해보기",
    link: "/discount",
    external: false,
  },
  {
    type: "solid" as const,
    title: "풀세트 구성 업그레이드",
    subtitle: "무선 송수신기를 추가 비용 없이 이용하세요.",
    benefits: [
      { label: "BURANO 풀세트 기본 포함", detail: "테라덱 볼트 1000 XT (1:1)" },
      { label: "예약 시 요청해 주세요", detail: "FX3 · FX6 · FX9 · A7S3\nRED 코모도 풀세트" },
    ],
    cta: "풀세트 장비 보기",
    link: "/equipment/카메라 풀세트",
    external: false,
  },
  {
    type: "image" as const,
    image: "/images/fx3-shoot.jpg",
    imageClass: "object-[53%_center] md:object-center",
    title: "FX3 M/V 세트\n단, 10만원",
    subtitle: "학생 30% · 사업자 20% · 장기 최대 50%",
    cta: "카톡으로 예약하기",
    link: inquiryUrl,
    external: true,
  },
  {
    type: "image" as const,
    image: "/images/burano.jpg",
    imageClass: "ml-auto object-left mask-l-from-75% md:w-[70%] md:object-center",
    title: "부라노도 최저가",
    subtitle: "하이엔드 시네마 카메라, 부담 없는 가격으로.",
    cta: "장비 목록 보기",
    link: "#products",
    external: false,
  },
];

// 할인 계산기의 학생·장기·재방문 순서로 예시 한 건을 표시한다.
const example = [
  { name: "학생", pct: 30 },
  { name: "장기 5일", pct: 20 },
  { name: "재방문", pct: 10 },
];
const base = 100000;
const total = Math.round(example.reduce((price, item) => price * (1 - item.pct / 100), base));
const savings = ((1 - total / base) * 100).toFixed(1);

const cardStyle = "col-start-2 row-start-2 flex flex-col justify-center rounded-xl border border-white/15 bg-white/[0.07] px-2.5 py-3 min-[370px]:px-3.5 md:row-span-3 md:row-start-1 md:self-center md:p-6";
const figureStyle = "text-[clamp(1.65rem,8vw,2.25rem)] font-extrabold leading-tight tracking-tight tabular-nums md:text-5xl";

function DiscountCalcCard() {
  return (
    <aside aria-label="할인 계산 예시" className={cardStyle}>
      <p className="mb-1 text-center text-xs font-medium text-white/80 md:mb-4 md:text-base">순차 할인 예시</p>
      {example.map(item => (
        <div key={item.name} className="flex items-center justify-between leading-5 text-[13px] text-white/90 md:py-1.5 md:text-base">
          <span>{item.name}</span>
          <strong className="tabular-nums">{item.pct}%</strong>
        </div>
      ))}
      <div className="mt-1.5 border-t border-white/20 pt-1.5 text-center md:mt-4 md:pt-4">
        <p className={figureStyle + " text-[#ff866e]"}><span className="sr-only">총 할인율 </span>{savings}%</p>
        <p className="mt-0.5 whitespace-nowrap text-xs tabular-nums tracking-tight text-white/75 min-[390px]:text-[13px] md:mt-2 md:text-base">
          <span className="sm:hidden">{base / 10000}만원</span>
          <span className="hidden sm:inline">{formatPrice(base)}</span>
          {" → "}<strong className="text-white">{formatPrice(total)}</strong>
        </p>
      </div>
    </aside>
  );
}

function UpgradeCard() {
  return (
    <aside aria-label="무선 송수신기 혜택" className={cardStyle + " items-center text-center"}>
      <Radio aria-hidden="true" className="mb-1 size-9 text-green-400 md:mb-3 md:size-14" />
      <p className="text-sm font-semibold md:text-lg">무선 송수신기</p>
      <p className="mt-2 w-full border-t border-white/20 pt-2 text-xs text-white/80 md:mt-5 md:pt-5 md:text-base">추가 비용</p>
      <p className={figureStyle + " text-green-400"}>₩0</p>
    </aside>
  );
}

const primary = "inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-3 text-sm font-semibold text-white hover:bg-accent-dark min-[370px]:px-5 md:px-6 md:py-3.5 md:text-base";
const secondary = "inline-flex min-h-11 items-center text-[13px] text-white/90 hover:underline underline-offset-4 min-[370px]:text-sm md:text-base";

export default function HeroBanner() {
  const [viewport, carousel] = useEmblaCarousel({
    loop: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!carousel) return;
    const select = () => setCurrent(carousel.selectedScrollSnap());
    const down = () => setDragging(true);
    const up = () => setDragging(false);
    carousel.on("select", select).on("reInit", select).on("pointerDown", down).on("pointerUp", up);
    return () => {
      carousel.off("select", select).off("reInit", select).off("pointerDown", down).off("pointerUp", up);
    };
  }, [carousel]);

  useEffect(() => {
    if (!carousel || paused || dragging) return;
    const timer = window.setTimeout(() => carousel.scrollNext(), 5500);
    return () => window.clearTimeout(timer);
  }, [carousel, current, paused, dragging]);

  return (
    <section aria-label="빌리지 할인과 장비 안내" aria-roledescription="슬라이드 쇼"
      data-rental-actions className="relative overflow-hidden bg-[#232323] text-white"
      onKeyDown={event => {
        if (event.key === "ArrowRight") carousel?.scrollNext();
        if (event.key === "ArrowLeft") carousel?.scrollPrev();
      }}>
      <h1 className="sr-only">빌리지 카메라·촬영장비 렌탈</h1>
      <div ref={viewport} className="overflow-hidden">
        <div className="flex touch-pan-y touch-pinch-zoom">
          {slides.map((slide, index) => (
            <div key={slide.title} role="group" aria-roledescription="슬라이드"
              aria-label={`${index + 1} / ${slides.length}`} inert={current !== index} aria-hidden={current !== index}
              className="relative min-w-0 flex-[0_0_100%] overflow-hidden"
              onFocus={e => { if (e.target.matches(":focus-visible")) setPaused(true); }}>
              {slide.type === "image" && (
                <div className="absolute inset-0 bg-black">
                  <img className={`h-full w-full object-cover ${slide.imageClass}`}
                    src={slide.image} alt="" draggable={false} />
                  <div className="absolute inset-0 bg-linear-to-b from-black/80 via-black/30 to-black/85 md:bg-linear-to-r md:via-black/45 md:to-black/10" />
                </div>
              )}
              <div className={`relative mx-auto grid h-full min-h-[344px] max-w-7xl content-center gap-x-3 gap-y-3 break-keep px-4 pb-12 pt-4 min-[370px]:gap-x-5 min-[370px]:px-5 sm:px-8 md:min-h-[440px] md:gap-x-8 md:gap-y-5 md:px-10 md:pb-16 md:pt-8 lg:min-h-[480px] lg:gap-x-16 lg:px-20 ${
                slide.type === "solid" ? "grid-cols-[minmax(0,1fr)_clamp(120px,39vw,216px)] md:grid-cols-[minmax(0,1fr)_min(33vw,310px)]" : "grid-cols-1 max-md:content-between"
              }`}>
                <div className="col-span-full md:col-span-1">
                  <Link href="/location" className="mb-1 inline-flex items-center gap-1 text-[13px] text-white/75 hover:underline md:mb-3 md:text-sm">
                    <MapPin size={14} aria-hidden="true" />홍대입구역 1번 출구 도보 3분
                  </Link>
                  <h2 className="whitespace-pre-line text-[clamp(1.65rem,7.6vw,2.25rem)] font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
                    {slide.title}
                  </h2>
                  <p className={`mt-1.5 text-sm md:mt-3 md:text-lg ${slide.type === "solid" ? "text-white/80 max-md:sr-only" : "text-shadow-sm font-medium"}`}>{slide.subtitle}</p>
                </div>
                {slide.type === "solid" && <>
                  <dl className="col-start-1 row-start-2 flex min-w-0 flex-col justify-evenly gap-1.5 md:gap-3 lg:flex-row lg:flex-wrap lg:justify-start lg:gap-x-5 xl:gap-x-8">
                    {slide.benefits.map(benefit => (
                      <div key={benefit.label}>
                        <dt className="text-[clamp(14px,4vw,17px)] font-bold leading-snug tracking-tight md:text-lg">
                          {benefit.label}
                        </dt>
                        <dd className="mt-0.5 whitespace-pre-line text-[13px] leading-[1.4] text-white/70 md:mt-1 md:text-sm">
                          {benefit.detail}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {index === 0 ? <DiscountCalcCard /> : <UpgradeCard />}
                </>}
                <div className="col-span-full flex flex-wrap items-center gap-x-3 min-[370px]:gap-x-5 md:col-span-1 md:col-start-1 lg:gap-x-7">
                  {slide.external ? (
                    <a href={slide.link} target="_blank" rel="noopener noreferrer" className={primary}>{slide.cta}</a>
                  ) : slide.link === "#products" ? (
                    <a href="#products" className={primary}>{slide.cta}</a>
                  ) : (
                    <Link href={slide.link} className={primary}>{slide.cta}</Link>
                  )}
                  <div className="flex items-center gap-3 min-[370px]:gap-4 lg:gap-6">
                    {slide.external
                      ? <a href="#products" className={secondary}>장비 목록 보기</a>
                      : <a href={inquiryUrl} target="_blank" rel="noopener noreferrer" className={secondary}>카톡 견적 문의</a>}
                    <a href={friendUrl} target="_blank" rel="noopener noreferrer" className={secondary}>채널 추가</a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-1 flex items-center justify-center gap-1 md:bottom-3">
        <button type="button" aria-label="이전 배너" className="grid size-11 place-items-center" onClick={() => carousel?.scrollPrev()}>
          <ChevronLeft size={19} aria-hidden="true" />
        </button>
        {slides.map((slide, i) => (
          <button key={slide.title} type="button" aria-label={`${i + 1}번 배너 ${slide.title}`}
            aria-current={i === current ? "true" : undefined} onClick={() => carousel?.scrollTo(i)}
            className="flex h-11 w-7 items-center justify-center md:w-10">
            <span className={`h-1 w-full rounded-full ${i === current ? "bg-white" : "bg-white/30"}`} />
          </button>
        ))}
        <button type="button" aria-label="다음 배너" className="grid size-11 place-items-center" onClick={() => carousel?.scrollNext()}>
          <ChevronRight size={19} aria-hidden="true" />
        </button>
        <button type="button" aria-label={paused ? "자동 재생" : "자동 재생 일시정지"} className="grid size-11 place-items-center"
          onClick={() => setPaused(value => !value)}>
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
