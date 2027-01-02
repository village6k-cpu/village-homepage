// VILLAGE — Hero Section (코랄 accent, Pretendard)
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "wouter";
import { inquiryUrl } from "@/lib/rental";
import { formatPrice } from "@/lib/products";

const slides = [
  {
    type: "solid" as const,
    title: "할인은 중복 적용됩니다",
    badges: [
      { label: "학생 30%" },
      { label: "개인사업자·프리랜서 20%" },
      { label: "장기 최대 50%" },
      { label: "재방문 10%" },
      { label: "소개 할인 5%" },
      { label: "히든 할인" },
    ],
    notice: "기본 할인 택1 · 재방문과 소개 중 택1 · 할인은 순차 적용",
    bottomNote: "재방문은 첫 반납일부터 30일 이내 · 본인 1회 · 최대 2만원",
    cta: "내 할인 계산해보기",
    link: "/discount",
    external: false,
  },
  {
    type: "solid" as const,
    title: "풀세트 구성 업그레이드",
    subtitle: "무선 송수신기 추가 비용 0원",
    badges: [
      { label: "FX3 풀세트" },
      { label: "FX6 풀세트" },
      { label: "FX9 풀세트" },
      { label: "A7S3 풀세트" },
      { label: "RED 코모도 풀세트" },
    ],
    notice: "위 5종은 예약 시 요청해 주세요.",
    bottomNote: "BURANO 풀세트 기본 포함 · 테라덱 볼트 1000 XT (1:1)",
    cta: "풀세트 장비 보기",
    link: "/equipment/카메라 풀세트",
    external: false,
  },
  {
    type: "image" as const,
    image: "/images/fx3-shoot.jpg",
    title: "FX3 M/V 세트\n단, 10만원",
    subtitle: "학생 30% · 사업자 20% · 장기 최대 50%",
    cta: "카톡으로 예약하기",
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
  { name: "학생 할인", pct: 30 },
  { name: "장기 할인 (5일)", pct: 20 },
  { name: "재방문 할인", pct: 10 },
];
const base = 100000;
const total = Math.round(example.reduce((price, item) => price * (1 - item.pct / 100), base));
const savings = ((1 - total / base) * 100).toFixed(1);

function DiscountCalcCard() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.06] p-5">
      <p className="mb-3.5 text-xs text-white/50">할인 시뮬레이션 (예시)</p>
      {example.map((item, i) => (
        <div key={item.name}>
          {i > 0 && <div className="my-0.5 text-center text-[11px] text-white/25">×</div>}
          <div className="flex items-center justify-between rounded-md border border-accent/30 bg-accent/15 px-3.5 py-2.5">
            <span className="text-xs text-white/70">{item.name}</span>
            <strong className="text-sm text-accent">{item.pct}%</strong>
          </div>
        </div>
      ))}
      <div className="mt-3 rounded-lg border border-accent/30 bg-accent/10 p-3.5 text-center">
        <p className="mb-1 text-xs text-white/50">예상 최종 할인율</p>
        <p className="text-[32px] leading-[1.2] text-accent" style={{ fontFamily: "'Impact', 'Arial Black', sans-serif" }}>{savings}%</p>
        <p className="mt-1 text-[11px] text-white/40">{formatPrice(base)} → {formatPrice(total)}</p>
      </div>
    </div>
  );
}

function UpgradeCard() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.06] p-5">
      <p className="mb-4 text-xs text-white/50">풀세트 업그레이드 내역</p>
      <div className="mb-3 flex flex-col items-center gap-3 rounded-lg border border-[#22C55E]/25 bg-[#22C55E]/10 px-3.5 py-5">
        <span className="material-symbols-outlined text-[#22C55E]" style={{ fontSize: "40px" }} aria-hidden="true">sensors</span>
        <p className="text-sm font-bold text-[#22C55E]">무선 송수신기</p>
        <p className="text-[11px] text-white/50">BURANO 기본 포함 · 나머지 5종 요청 시</p>
      </div>
      <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3.5 text-center">
        <p className="mb-1 text-xs text-white/50">추가 비용</p>
        <p className="text-[32px] leading-[1.2] text-[#22C55E]" style={{ fontFamily: "'Impact', 'Arial Black', sans-serif" }}>₩0</p>
        <p className="mt-1 text-[11px] text-white/40">가격 변동 없음</p>
      </div>
    </div>
  );
}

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
      className="relative h-[480px] w-full overflow-hidden bg-[#2A2A2A] md:h-[560px]"
      onKeyDown={event => {
        if (event.key === "ArrowRight") carousel?.scrollNext();
        if (event.key === "ArrowLeft") carousel?.scrollPrev();
      }}>
      <h1 className="sr-only">빌리지 카메라·촬영장비 렌탈</h1>
      <div ref={viewport} className="h-full overflow-hidden">
        <div className="flex h-full touch-pan-y touch-pinch-zoom">
          {slides.map((slide, index) => (
            <div key={slide.title} role="group" aria-roledescription="슬라이드"
              aria-label={`${index + 1} / ${slides.length}`} inert={current !== index} aria-hidden={current !== index}
              className="relative min-w-0 flex-[0_0_100%] overflow-hidden"
              onFocus={e => { if (e.target.matches(":focus-visible")) setPaused(true); }}>
              {slide.type === "image" && (
                <div className="absolute inset-0 bg-black">
                  <img className="h-full w-full object-cover" src={slide.image} alt="" draggable={false}
                    style={{ objectPosition: slide.imagePosition || "center" }} />
                  <div className="absolute inset-0" style={{ background: index === 3 ? "rgba(30,30,30,0.35)" : "rgba(30,30,30,0.55)" }} />
                  <div className="hero-gradient absolute inset-0" />
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60px]"
                style={{ background: "linear-gradient(to bottom, transparent, rgba(245,243,239,0.3))" }} />
              <div className="relative mx-auto flex h-full max-w-7xl items-center px-6 md:px-20">
                {slide.type === "solid" ? (
                  <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-center w-full">
                    {/* 왼쪽: 카피 + 태그 + CTA */}
                    <div className="flex-1">
                      <h2 className="text-white mb-2 leading-tight whitespace-pre-line text-2xl md:text-5xl"
                        style={{ fontFamily: "'Impact', 'Arial Black', sans-serif", fontWeight: 400 }}>
                        {slide.title}
                      </h2>
                      {slide.subtitle && (
                        <p className="text-sm md:text-lg mb-3 md:mb-4" style={{ color: "rgba(255,255,255,0.6)" }}>
                          {slide.subtitle}
                        </p>
                      )}

                      <div className="mb-4 md:mb-6">
                        <div className="flex flex-wrap gap-1.5 md:gap-2 mb-2 md:mb-3">
                          {slide.badges.map(b => (
                            <span key={b.label}
                              style={{
                                border: "1px solid rgba(255, 255, 255, 0.2)",
                                color: "rgba(255, 255, 255, 0.7)",
                                background: "none",
                                padding: "4px 10px",
                                borderRadius: "4px",
                                fontSize: "11px",
                                fontWeight: 500,
                              }}>
                              {b.label}
                            </span>
                          ))}
                        </div>
                        {slide.notice && (
                          <p className="mb-2" style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>
                            {slide.notice}
                          </p>
                        )}
                        {slide.bottomNote && (
                          <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>{slide.bottomNote}</p>
                        )}
                      </div>

                      <Link href={slide.link}
                        className="bg-accent text-white px-6 py-3 md:px-8 md:py-4 font-medium text-sm md:text-base rounded-lg hover:bg-accent-dark transition-colors inline-flex items-center gap-3">
                        {slide.cta}
                      </Link>
                    </div>

                    {/* 오른쪽: 카드 (모바일 숨김) */}
                    <aside className="hidden md:block md:w-[280px] flex-shrink-0" aria-label={index === 0 ? "할인 계산 예시" : "무선 송수신기 혜택"}>
                      {index === 0 ? <DiscountCalcCard /> : <UpgradeCard />}
                    </aside>
                  </div>
                ) : (
                  <div className="flex flex-col justify-center">
                    <h2 className="font-bold text-2xl md:text-6xl text-white mb-2 md:mb-5 leading-tight whitespace-pre-line">
                      {slide.title}
                    </h2>
                    <p className="font-medium text-sm md:text-xl text-zinc-300 mb-5 md:mb-8">
                      {slide.subtitle}
                    </p>
                    <div className="flex gap-3 md:gap-4">
                      <a href={slide.link} target={slide.external ? "_blank" : undefined}
                        rel={slide.external ? "noopener noreferrer" : undefined}
                        className="bg-accent text-white px-5 py-2.5 md:px-8 md:py-4 font-medium text-xs md:text-base rounded-lg hover:bg-accent-dark transition-colors inline-flex items-center gap-2">
                        {slide.cta}
                      </a>
                      {slide.external && (
                        <a href="#products" onClick={(e) => { e.preventDefault(); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}
                          className="border border-white/50 text-white px-5 py-2.5 md:px-8 md:py-4 font-medium text-xs md:text-base rounded-lg hover:bg-white/10 transition-colors">
                          장비 목록 보기
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-3">
        {slides.map((slide, i) => (
          <button key={slide.title} type="button" aria-label={`${i + 1}번 배너 ${slide.title}`}
            aria-current={i === current ? "true" : undefined} onClick={() => carousel?.scrollTo(i)}
            className="flex h-11 w-12 items-center">
            <span className={`h-1 w-full rounded-full ${i === current ? "bg-white" : "bg-white/30"}`} />
          </button>
        ))}
        <button type="button" className="sr-only focus:not-sr-only focus:absolute focus:bottom-11 focus:bg-black focus:p-2 focus:text-white"
          onClick={() => setPaused(value => !value)}>{paused ? "자동 재생" : "자동 재생 일시정지"}</button>
      </div>
    </section>
  );
}
