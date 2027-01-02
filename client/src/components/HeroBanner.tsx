// VILLAGE — Hero Section (코랄 accent, Pretendard)
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "wouter";
import { friendUrl, inquiryUrl } from "@/lib/rental";
import { newCustomerBenefit, referrerBenefit } from "@/lib/referral";
import { formatPrice } from "@/lib/products";

const slides = [
  {
    type: "solid" as const,
    title: "첫 대여 후, 다음 대여 10% 할인",
    badges: [
      { label: "학생 30%" },
      { label: "사업자 20%" },
      { label: "장기 최대 50%" },
      { label: "재방문 10%" },
      { label: "소개 +5%" },
      { label: "히든 할인" },
    ],
    notice: "학생·사업자 중 택1 · 재방문 혜택은 다른 쿠폰 및 소개 할인과 중복 불가",
    bottomNote: "배터리 + SD카드 무료 포함 · 보증금 없음 · 선결제 없음",
    cta: "내 할인 계산해보기",
    link: "/discount",
    external: false,
  },
  {
    type: "solid" as const,
    title: "풀세트 구성 업그레이드",
    subtitle: "무선 송수신기 포함, 가격은 동일",
    badges: [
      { label: "FX3 풀세트" },
      { label: "FX6 풀세트" },
      { label: "FX9 풀세트" },
      { label: "A7S3 풀세트" },
      { label: "BURANO 풀세트" },
      { label: "RED 코모도 풀세트" },
    ],
    notice: "",
    bottomNote: "별도 요청 없이 위 여섯 풀세트에 기본 포함됩니다",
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

// 할인계산기와 같은 방식으로 적용 가능한 할인만 순차 계산한다.
const example = [
  { name: "학생 할인", pct: 30 },
  { name: "장기 할인 (5일)", pct: 20 },
  { name: "소개 할인", pct: 5 },
];
const base = 100000;
const total = Math.round(example.reduce((price, item) => price * (1 - item.pct / 100), base));
const savings = ((1 - total / base) * 100).toFixed(1);

function DiscountCalcCard() {
  return (
    <div style={{
      background: "rgba(255, 255, 255, 0.06)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "20px",
      width: "100%",
    }}>
      <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.75)", marginBottom: "14px" }}>
        첫 대여 시 소개 할인 예시
      </p>

      {example.map((item, i) => (
        <div key={item.name}>
          {i > 0 && (
            <div style={{ textAlign: "center", fontSize: "11px", color: "rgba(255,255,255,0.25)", margin: "2px 0" }}>
              ↓
            </div>
          )}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 14px",
            borderRadius: "6px",
            background: "rgba(232, 89, 60, 0.15)",
            border: "1px solid rgba(232, 89, 60, 0.3)",
          }}>
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{item.name}</span>
            <span style={{
              fontSize: "14px",
              fontWeight: 700,
              color: "#E8593C",
            }}>{item.pct}%</span>
          </div>
        </div>
      ))}

      {/* 결과 */}
      <div style={{
        marginTop: "12px",
        padding: "14px",
        background: "rgba(232, 89, 60, 0.1)",
        border: "1px solid rgba(232, 89, 60, 0.3)",
        borderRadius: "8px",
        textAlign: "center",
      }}>
        <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.75)", marginBottom: "4px" }}>예상 최종 할인율</p>
        <p style={{
          fontFamily: "'Impact', 'Arial Black', sans-serif",
          fontSize: "32px",
          color: "#E8593C",
          lineHeight: 1.2,
        }}>{savings}%</p>
        <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.75)", marginTop: "4px" }}>
          {formatPrice(base)} → {formatPrice(total)}
        </p>
      </div>
    </div>
  );
}

/* 풀세트 업그레이드 카드 */
function UpgradeCard() {
  return (
    <div style={{
      background: "rgba(255, 255, 255, 0.06)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "20px",
      width: "100%",
    }}>
      <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.75)", marginBottom: "16px" }}>
        풀세트 업그레이드 내역
      </p>

      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        padding: "20px 14px",
        borderRadius: "8px",
        background: "rgba(34, 197, 94, 0.1)",
        border: "1px solid rgba(34, 197, 94, 0.25)",
        marginBottom: "12px",
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: "40px", color: "#22C55E" }}>sensors</span>
        <p style={{ fontSize: "14px", fontWeight: 700, color: "#22C55E", textAlign: "center" }}>
          무선 송수신기
        </p>
        <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.75)", textAlign: "center" }}>
          기본 포함
        </p>
      </div>

      <div style={{
        padding: "14px",
        background: "rgba(255, 255, 255, 0.04)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "8px",
        textAlign: "center",
      }}>
        <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.75)", marginBottom: "4px" }}>추가 비용</p>
        <p style={{
          fontFamily: "'Impact', 'Arial Black', sans-serif",
          fontSize: "32px",
          color: "#22C55E",
          lineHeight: 1.2,
        }}>₩0</p>
        <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.75)", marginTop: "4px" }}>
          가격 변동 없음
        </p>
      </div>
    </div>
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
              <div className="relative mx-auto flex h-full min-h-[460px] max-w-7xl items-center gap-8 px-6 pb-16 pt-7 sm:px-10 md:min-h-[560px] lg:gap-12 lg:px-20">
                <div className="min-w-0 flex-1 break-keep">
                  <Link href="/location" className="mb-3 inline-block text-sm text-white/75 hover:underline">
                    홍대입구역 1번 출구 도보 3분
                  </Link>
                  <h2 className="mb-3 whitespace-pre-line text-[clamp(1.55rem,7vw,2rem)] font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
                    {slide.title}
                  </h2>
                  {slide.subtitle && <p className="mb-4 text-sm text-white/85 sm:text-lg">{slide.subtitle}</p>}
                  {slide.type === "solid" && (
                    <>
                      <div className={`mb-3 grid w-fit gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-2 ${index === 0 ? "grid-cols-[repeat(3,auto)]" : "grid-cols-2"}`}>
                        {slide.badges.map(b => (
                          <span key={b.label} className="rounded-md border border-white/25 px-2 py-1 text-center text-xs sm:px-2.5 font-medium text-white/90 sm:text-sm">
                            {b.label}
                          </span>
                        ))}
                      </div>
                      {index === 0 && <p className="mb-3 text-sm font-semibold leading-relaxed text-white sm:text-base">
                        첫 유료 대여 본인 확인·반납·결제 완료 시 자동 지급<br />
                        반납일부터 30일 · 본인 1회 · 최대 2만원
                      </p>}
                      {index === 0 && (
                        <p className="mb-2 text-xs font-medium leading-relaxed text-white/90 sm:text-sm">
                          {newCustomerBenefit}<br />{referrerBenefit}
                        </p>
                      )}
                      {slide.notice && <p className="mb-1 text-xs leading-relaxed text-white/75 sm:text-sm">{slide.notice}</p>}
                      <p className="text-xs leading-relaxed text-white/75 sm:text-sm">{slide.bottomNote}</p>
                      {index === 0 && (
                        <p className="mt-3 text-sm font-semibold md:hidden">
                          첫 대여 예시 · 학생 30% · 장기 20% · 소개 5%<br />
                          {formatPrice(base)} → {formatPrice(total)} ({savings}% 할인)
                        </p>
                      )}
                    </>
                  )}
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 sm:mt-7">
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
                {slide.type === "solid" && (
                  <div className="hidden w-[280px] shrink-0 md:block">
                    {index === 0 ? <DiscountCalcCard /> : <UpgradeCard />}
                  </div>
                )}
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
