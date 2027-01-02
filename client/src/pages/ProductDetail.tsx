import { cameraContents } from "@/lib/cameraContents";
import RelatedGear from "@/components/RelatedGear";
// VILLAGE — 장비 상세 페이지 (구성품 표시)
import QuoteButton from "@/components/QuoteButton";
import { camcorders, includedKit } from "@/lib/camcorders";
import ProductImage from "@/components/ProductImage";
import { useEffect } from "react";
import { useParams, Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import UsageNoticePopup from "@/components/UsageNoticePopup";
import RentalActions from "@/components/RentalActions";
import { products, formatPrice, Product, splitProductTitle } from "@/lib/products";
import { productComponents, Component } from "@/lib/productComponents";

const tagStyles: Record<string, string> = {
  SALE: "bg-accent text-white",
  NEW: "bg-tag-dark text-white",
  BEST: "bg-tag-dark text-white",
  "입고예정": "bg-divider text-text-secondary",
};

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const product = products.find((p: Product) => p.id === id);

  useEffect(() => {
    if (!product) return;
    const originalTitle = document.title;
    document.title = product.name + " 대여 | 홍대 카메라빌리지";
    return () => { document.title = originalTitle; };
  }, [product]);

  if (!product) {
    return (
      <div className="bg-bg-primary text-text-primary min-h-screen">
        <Header />
        <main className="pt-20">
          <div className="max-w-4xl mx-auto px-6 py-24 text-center">
            <h1 className="text-2xl font-bold mb-4">장비를 찾을 수 없습니다</h1>
            <Link href="/" className="text-accent hover:underline">홈으로 돌아가기</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const components = productComponents[id] || [];
  const [title, included] = splitProductTitle(product.name);
  const cam = camcorders.find(c => c.id === product.id);
  const discountPrice = Math.round(product.priceDay * 0.7);
  const tagClass = product.tag ? tagStyles[product.tag] || "" : "";
  const noticeVariant = product.zoomLensCenter || [69, 92, 106, 107].includes(id) ? "gm-zoom" : "default";

  // 풀세트 상품 (무선 송수신기 포함)
  const FULLSET_IDS = [13, 84, 112, 170, 179, 182];
  const isFullSet = FULLSET_IDS.includes(id);

  // Find related products in same category (exclude self)
  const related = products
    .filter((p: Product) => p.category === product.category && p.id !== id)
    .slice(0, 4);

  return (
    <div className="bg-bg-primary text-text-primary min-h-screen">
      <Header />
      <main className="pt-20">
        {/* 뒤로가기 + 브레드크럼 */}
        <div className="max-w-5xl mx-auto px-6 md:px-12 pt-8 pb-4">
          <nav className="flex items-center gap-2 text-sm text-text-muted">
            <Link href="/" className="hover:text-accent transition-colors">홈</Link>
            <span>/</span>
            <Link href="/#products" className="hover:text-accent transition-colors">장비 목록</Link>
            <span>/</span>
            <span className="text-text-primary font-medium truncate max-w-[200px]">{product.name}</span>
          </nav>
        </div>

        {/* 상품 메인 정보 */}
        <div className="max-w-5xl mx-auto px-6 md:px-12 pb-12">
          <div className="flex flex-col md:flex-row gap-8 md:gap-12">
            {/* 이미지 */}
            <div className="md:w-1/2">
              <div className="bg-white rounded-2xl p-8 md:p-12 flex items-center justify-center aspect-[4/3] relative">
                <ProductImage product={product} eager />
                {product.tag && (
                  <div className={`absolute top-4 left-4 px-3 py-1 text-xs font-medium rounded-md ${tagClass}`}>
                    {product.tag}
                  </div>
                )}
              </div>
            </div>

            {/* 정보 */}
            <div className="md:w-1/2 flex flex-col justify-center">
              <p className="text-text-muted text-sm mb-2">{product.category}</p>
              <h1 className="text-2xl md:text-3xl font-bold mb-6 leading-tight break-keep [overflow-wrap:anywhere]">
                {title}
                {included && <span className="mt-1 block text-base font-medium text-text-secondary"> {included}</span>}
              </h1>

              {cam && <div className="mb-4 text-sm">
                <p className="font-semibold">{cam.feature}</p>
                <p className="mt-1">24시간 기본 대여료 {formatPrice(product.priceDay)} · 부가세 별도</p>
                <Link href="/camcorder" className="mt-2 inline-block text-accent hover:underline">AX-700 · AX43A · Z90 비교하기 →</Link>
              </div>}
              {(id === 9 || id === 13) && <Link href={id === 9 ? "/product/13" : "/product/9"}
                className="mb-4 text-sm font-semibold text-accent hover:underline">
                {id === 9 ? "BURANO 풀세트 보기 →" : "BURANO 베이직 세트 보기 →"}
              </Link>}
              {/* 가격 */}
              <div className="mb-6">
                {product.priceDay === 0 ? (
                  <span className="text-accent font-bold text-2xl">무료</span>
                ) : (
                  <>
                    <div className="flex items-baseline gap-3 mb-1">
                      <span className="text-accent font-bold text-3xl">{formatPrice(discountPrice)}</span>
                      <span className="text-text-muted text-sm">/ 24h</span>
                    </div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-text-muted text-sm line-through">{formatPrice(product.priceDay)}</span>
                      <span className="text-xs font-medium text-accent bg-accent/10 px-2 py-0.5 rounded">학생 30% 할인가</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-text-primary text-base font-semibold">{formatPrice(Math.round(product.priceDay * 0.8))}</span>
                      <span className="text-xs font-medium text-text-secondary bg-bg-primary px-2 py-0.5 rounded">사업자·프리랜서 20% 할인가</span>
                    </div>
                  </>
                )}
              </div>

              {/* 풀세트 무선 송수신기 포함 배지 */}
              {isFullSet && (
                <div className="flex items-center gap-2 px-4 py-3 mb-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="material-symbols-outlined text-emerald-500 !text-lg">sensors</span>
                  <span className="text-sm font-semibold text-emerald-600">무선 송수신기 포함</span>
                  <span className="text-xs text-emerald-500 ml-auto">추가 비용 없음</span>
                </div>
              )}

              {id === 92 && <div className="mb-5 text-sm">
                <p className="font-semibold">한 개만 필요하면 단품을 선택하세요.</p>
                {products.filter(p => p.zoomLensCenter).map(p => <Link key={p.id} href={"/product/" + p.id}
                  className="flex justify-between gap-2 border-b border-divider py-3 hover:text-accent">
                  <span>{p.name}</span><span>{formatPrice(p.priceDay)} →</span>
                </Link>)}
              </div>}
              {product.zoomLensCenter && <Link href="/product/92" className="mb-4 text-sm underline underline-offset-4">GM 줌렌즈 3종 세트 보기 →</Link>}

              {/* 제품별 안내 문구 */}
              {product.detailNote && (
                <div className="flex items-start gap-2.5 px-4 py-3.5 mb-4 rounded-xl bg-white border border-divider">
                  <span className="material-symbols-outlined text-text-muted !text-lg mt-0.5">info</span>
                  <span className="text-sm text-text-secondary leading-relaxed">{product.detailNote}</span>
                </div>
              )}

              {/* 혜택 안내 */}
              <div className="bg-white rounded-xl p-4 mb-6 space-y-2">
                {(product.category === "카메라" || product.category === "카메라 풀세트") && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-accent">✓</span>
                    <span className="text-text-secondary">{cam ? includedKit : cameraContents(product)}</span>
                  </div>
                )}
                {isFullSet && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-accent">✓</span>
                    <span className="text-text-secondary font-medium">무선 송수신기 포함 (가격 동일)</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-accent">✓</span>
                  <span className="text-text-secondary">보증금 없음 · 선결제 없음</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-accent">✓</span>
                  <span className="text-text-secondary">학생·사업자 중 택1 + 장기 할인 가능 · 재방문·소개 중 택1</span>
                </div>
              </div>

              {product.tag !== "입고예정" && <div className="mb-2 rounded-xl border border-divider bg-white py-0.5">
                <QuoteButton product={product} />
              </div>}
              <RentalActions key={product.id} equipment={product.name} />

              <Link
                href={`/guide?q=${encodeURIComponent(product.name)}`}
                className="mt-3 flex w-full items-center justify-center gap-2.5 rounded-xl border border-accent/40 bg-white px-6 py-3.5 text-base font-bold text-accent transition-colors hover:bg-accent/5"
              >
                <span className="material-symbols-outlined">smart_display</span>
                이 장비 사용법 보기
              </Link>
            </div>
          </div>
        </div>

        <RelatedGear focus={product.id} />
        {/* 구성품 목록 */}
        {components.length > 0 && (
          <div className="max-w-5xl mx-auto px-6 md:px-12 pb-16">
            <div className="mb-6">
              <h2 className="text-xl md:text-2xl font-bold mb-2">세트 구성품</h2>
              <div className="accent-line" />
              <p className="text-text-muted text-sm mt-3">
                이 장비를 대여하시면 아래 구성품이 모두 포함됩니다.
              </p>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden">
              {/* 헤더 */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-bg-primary border-b border-divider text-sm font-medium text-text-muted">
                <div className="col-span-1 text-center">#</div>
                <div className="col-span-7">구성 장비</div>
                <div className="col-span-2 text-center">수량</div>
                <div className="col-span-2">비고</div>
              </div>

              {/* 구성품 리스트 */}
              {components.map((c: Component, i: number) => (
                <div key={i}
                  className={`grid grid-cols-12 gap-4 px-6 py-4 items-center ${
                    i < components.length - 1 ? "border-b border-divider/50" : ""
                  } hover:bg-bg-primary/50 transition-colors`}
                >
                  <div className="col-span-1 text-center text-text-muted text-sm hidden md:block">
                    {i + 1}
                  </div>
                  <div className="col-span-8 md:col-span-7">
                    <span className="text-sm md:text-base font-medium text-text-primary">{c.name}</span>
                    {c.note && /추가|별도|선택|\+|원/.test(c.note) && (
                      <span className="md:hidden block mt-1 text-xs font-semibold text-accent">{c.note}</span>
                    )}
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="inline-flex items-center justify-center min-w-[32px] h-7 bg-bg-primary rounded-md text-sm font-medium text-text-primary">
                      {c.qty}
                    </span>
                  </div>
                  <div className="col-span-2 hidden md:block">
                    {c.note && (
                      <span className="text-xs text-text-muted">{c.note}</span>
                    )}
                  </div>
                </div>
              ))}

              {/* 합계 */}
              <div className="px-6 py-4 bg-bg-primary border-t border-divider flex justify-between items-center">
                <span className="text-sm font-medium text-text-secondary">
                  총 {components.length}종 · {components.reduce((sum: number, c: Component) => sum + c.qty, 0)}개
                </span>
                <span className="text-xs text-text-muted">구성품은 재고 상황에 따라 동급 대체될 수 있습니다</span>
              </div>
            </div>
          </div>
        )}

        {/* 단품 안내 (구성품 없는 경우) */}
        {components.length === 0 && (
          <div className="max-w-5xl mx-auto px-6 md:px-12 pb-16">
            <div className="bg-white rounded-2xl p-8 text-center">
              <p className="text-text-muted text-sm">
                이 장비는 단품으로 대여됩니다. 추가 구성이 필요하시면 카카오톡으로 문의해주세요.
              </p>
            </div>
          </div>
        )}

        {/* 관련 장비 */}
        {related.length > 0 && (
          <div className="max-w-5xl mx-auto px-6 md:px-12 pb-24">
            <h2 className="text-xl font-bold mb-6">같은 카테고리 장비</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p: Product) => (
                <Link key={p.id} href={`/product/${p.id}`}
                  className="bg-white rounded-xl overflow-hidden hover:-translate-y-1 transition-transform group">
                  <div className="aspect-[4/3] p-4 flex items-center justify-center">
                    <ProductImage product={p} decorative className="motion-safe:group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-medium text-text-primary line-clamp-2 mb-1">{p.name}</h3>
                    {p.priceDay > 0 && (
                      <span className="text-accent text-sm font-medium">{formatPrice(Math.round(p.priceDay * 0.7))}</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
      <UsageNoticePopup
        key={noticeVariant === "gm-zoom" ? id : noticeVariant}
        variant={noticeVariant}
        productId={id}
      />
    </div>
  );
}
