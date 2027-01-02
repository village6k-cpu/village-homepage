// VILLAGE — Hero Section (코랄 accent, Pretendard)
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "wouter";
import { friendUrl, inquiryUrl } from "@/lib/rental";
import { Radio } from "lucide-react";
import { formatPrice } from "@/lib/products";

const slides = [
  {
    type: "solid" as const,
    title: "할인은 중복 적용됩니다",
    badges: [
      { label: "학생 30%" },
      { label: "사업자 20%" },
      { label: "장기 최대 50%" },
      { label: "재방문 10%" },
    ],
    note: "첫 반납일부터 30일 · 재방문 최대 2만원",
    cta: "내 할인 계산해보기",
    link: "/discount",
    external: false,
  },
  {
    type: "solid" as const,
    title: "풀세트 구성 업그레이드",
    subtitle: "무선 송수신기는 예약 시 요청해 주세요",
    badges: [
      { label: "FX3 풀세트" },
      { label: "FX6 풀세트" },
      { label: "FX9 풀세트" },
      { label: "A7S3 풀세트" },
      { label: "BURANO 풀세트" },
      { label: "RED 코모도 풀세트" },
    ],
    note: "",
    cta: "풀세트 장비 보기",
    link: "/equipment/카메라 풀세트",
    external: false,
  },
  {
    type: "image" as const,
    image: "/images/fx3-shoot.jpg",
    title: "FX3 M/V 세트\n단, 10만원",
    subtitle: "학생 30% · 사업자 20% · 장기 최대 50%",
    cta: "카카오톡으로 예약하기",
    link: inquiryUrl,
    external: true,
  },
  {
    type: "image" as const,
    image: "/images/burano.jpg",
    imagePosition: "right center",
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

const cardStyle = "col-start-2 row-start-2 w-full rounded-xl border border-white/10 bg-white/[0.06] p-2.5 text-center sm:row-start-1 sm:row-span-3 sm:self-center sm:p-4 md:p-5";
const figureStyle = "text-[1.65rem] font-extrabold leading-tight tracking-tight tabular-nums sm:text-[2rem]";

function DiscountCalcCard() {
  return (
    <aside aria-label="할인 계산 예시" className={cardStyle}>
      <p className="mb-2 text-[11px] text-white/75 sm:mb-3.5 sm:text-left sm:text-xs">할인 계산 예시</p>
      {example.map((item, i) => (
        <div key={item.name}>
          {i > 0 && <div aria-hidden="true" className="text-[10px] leading-3 text-white/45 sm:leading-5">↓</div>}
          <div className="flex items-center justify-between gap-1 rounded-md border border-accent/30 bg-accent/15 px-1.5 py-1.5 text-[11px] text-white/90 sm:px-3.5 sm:py-2.5 sm:text-xs">
            <span>{item.name}</span>
            <strong className="text-xs tabular-nums text-[#ff886e] sm:text-sm">{item.pct}%</strong>
          </div>
        </div>
      ))}
      <div className="mt-2 rounded-lg border border-accent/30 bg-accent/10 px-1 py-2 sm:mt-3 sm:p-3.5">
        <p className="text-[11px] text-white/80 sm:text-xs">총 할인율</p>
        <p className={figureStyle + " text-[#ff785b]"}>{savings}%</p>
        <p className="mt-1 text-[11px] tabular-nums text-white/80 sm:text-xs">
          <span className="inline-block">{formatPrice(base)} →</span>{" "}
          <span className="inline-block">{formatPrice(total)}</span>
        </p>
      </div>
    </aside>
  );
}

function UpgradeCard() {
  return (
    <aside aria-label="무선 송수신기 혜택" className={cardStyle}>
      <p className="mb-2 text-[11px] text-white/75 sm:mb-4 sm:text-left sm:text-xs">풀세트 업그레이드</p>
      <div className="flex flex-col items-center gap-1.5 rounded-lg border border-green-500/25 bg-green-500/10 px-1 py-3 sm:gap-3 sm:p-5">
        <Radio aria-hidden="true" className="size-8 text-green-400 sm:size-10" />
        <p className="text-xs font-bold text-green-400 sm:text-sm">무선 송수신기</p>
        <p className="text-[11px] text-white/80">요청 시에만 제공</p>
      </div>
      <div className="mt-2 rounded-lg border border-white/10 bg-white/[0.04] p-2 sm:mt-3 sm:p-3.5">
        <p className="text-[11px] text-white/80 sm:text-xs">추가 비용</p>
        <p className={figureStyle + " text-green-400"}>₩0</p>
      </div>
    </aside>
  );
}

const primary = "inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-accent-dark sm:px-7 sm:py-4 sm:text-base";
const secondary = "inline-flex min-h-11 items-center text-sm text-white underline decoration-white/50 underline-offset-4 hover:decoration-white";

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
      data-rental-actions className="relative overflow-hidden bg-[#2A2A2A] text-white"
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
                <div className="absolute inset-0">
                  <img className="h-full w-full object-cover" src={slide.image} alt="" draggable={false}
                    style={{ objectPosition: slide.imagePosition || "center" }} />
                  <div className="hero-gradient absolute inset-0 bg-black/20" />
                </div>
              )}
              <div className={`relative mx-auto grid min-h-[460px] h-full max-w-7xl content-center gap-x-3 gap-y-4 break-keep px-4 pb-16 pt-7 sm:gap-x-6 sm:px-8 md:min-h-[560px] md:gap-x-8 md:px-10 lg:gap-x-12 lg:px-20 ${
                slide.type === "solid" ? "grid-cols-[minmax(0,1fr)_clamp(128px,40vw,280px)] sm:grid-cols-[minmax(0,1fr)_min(35vw,280px)]" : "grid-cols-1"
              }`}>
                <div className="col-span-full sm:col-span-1">
                  <Link href="/location" className="mb-3 inline-block text-sm text-white/75 hover:underline">
                    홍대입구역 1번 출구 도보 3분
                  </Link>
                  <h2 className="whitespace-pre-line text-[clamp(1.45rem,6.6vw,2rem)] font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
                    {slide.title}
                  </h2>
                  {slide.subtitle && <p className="mt-3 text-sm text-white/85 sm:text-lg">{slide.subtitle}</p>}
                </div>
                {slide.type === "solid" && <>
                  <div className="col-start-1 row-start-2 min-w-0 self-center">
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {slide.badges.map(b => (
                        <span key={b.label} className="rounded border border-white/25 px-2 py-1 text-xs font-medium text-white/85 sm:px-2.5 sm:text-sm">
                          {b.label}
                        </span>
                      ))}
                    </div>
                    {slide.note && <p className="mt-3 text-xs leading-relaxed text-white/70 sm:text-sm">{slide.note}</p>}
                  </div>
                  {index === 0 ? <DiscountCalcCard /> : <UpgradeCard />}
                </>}
                <div className="col-span-full flex flex-wrap items-center gap-x-5 gap-y-1 sm:col-span-1 sm:col-start-1 sm:mt-2">
                  {slide.external ? (
                    <a href={slide.link} target="_blank" rel="noopener noreferrer" className={primary}>{slide.cta}</a>
                  ) : slide.link === "#products" ? (
                    <a href="#products" className={primary}>{slide.cta}</a>
                  ) : (
                    <Link href={slide.link} className={primary}>{slide.cta}</Link>
                  )}
                  <div className="flex items-center gap-5">
                    {slide.external
                      ? <a href="#products" className={secondary}>장비 목록 보기</a>
                      : <a href={inquiryUrl} target="_blank" rel="noopener noreferrer" className={secondary}>카톡으로 견적 문의</a>}
                    <a href={friendUrl} target="_blank" rel="noopener noreferrer" className={secondary}>채널 추가</a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1 sm:bottom-4">
        <button type="button" aria-label="이전 배너" className="grid size-11 place-items-center" onClick={() => carousel?.scrollPrev()}>
          <span aria-hidden="true" className="material-symbols-outlined">chevron_left</span>
        </button>
        {slides.map((slide, i) => (
          <button key={slide.title} type="button" aria-label={`${i + 1}번 배너 ${slide.title}`}
            aria-current={i === current ? "true" : undefined} onClick={() => carousel?.scrollTo(i)}
            className="flex h-11 w-9 items-center justify-center sm:w-12">
            <span className={`h-1 w-full rounded-full ${i === current ? "bg-white" : "bg-white/30"}`} />
          </button>
        ))}
        <button type="button" aria-label="다음 배너" className="grid size-11 place-items-center" onClick={() => carousel?.scrollNext()}>
          <span aria-hidden="true" className="material-symbols-outlined">chevron_right</span>
        </button>
        <button type="button" aria-label={paused ? "자동 재생" : "자동 재생 일시정지"} className="grid size-11 place-items-center"
          onClick={() => setPaused(value => !value)}>
          <span aria-hidden="true" className="material-symbols-outlined !text-xl">{paused ? "play_arrow" : "pause"}</span>
        </button>
      </div>
    </section>
  );
}
