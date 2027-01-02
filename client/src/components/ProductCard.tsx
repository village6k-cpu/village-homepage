// VILLAGE — Product Card (플랫 디자인, 코랄 accent)
import QuoteButton from "./QuoteButton";
import ProductImage from "./ProductImage";
import { Link } from "wouter";
import { Product, dailyDiscounts, formatPrice, splitProductTitle } from "@/lib/products";
import { productComponents } from "@/lib/productComponents";

const tagStyles: Record<string, string> = {
  SALE: "bg-accent text-white",
  NEW: "bg-tag-dark text-white",
  BEST: "bg-tag-dark text-white",
  "입고예정": "bg-bg-primary text-text-secondary",
};

export default function ProductCard({ product }: { product: Product }) {
  const [title, included] = splitProductTitle(product.name);
  const tagClass = product.tag ? tagStyles[product.tag] || "bg-bg-primary text-text-secondary" : "";
  const prices = dailyDiscounts(product.priceDay);
  const hasComponents = !!productComponents[product.id];

  return (
    <div className="flex min-w-0 flex-col bg-bg-card rounded-2xl overflow-hidden transition-transform hover:-translate-y-1">
    <Link href={`/product/${product.id}`}
      className="group flex flex-1 min-w-0 flex-col">
      <div className="aspect-[4/3] bg-bg-card p-8 flex shrink-0 items-center justify-center relative overflow-hidden">
        <ProductImage product={product} decorative className="motion-safe:group-hover:scale-105 transition-transform duration-500" />
        {product.tag && (
          <div className={`absolute top-4 left-4 px-3 py-1 text-[10px] font-medium rounded-md ${tagClass}`}>
            {product.tag}
          </div>
        )}
        {hasComponents && (
          <div className="absolute top-4 right-4 px-2 py-1 text-[10px] font-medium rounded-md bg-tag-dark text-white flex items-center gap-1">
            <span className="material-symbols-outlined !text-xs">inventory_2</span>
            세트
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3 xl:px-6">
        <h3 className="break-keep text-balance [overflow-wrap:anywhere] font-bold text-base xl:text-lg mb-1 text-text-primary">
          {title}
          {included && <span className="mt-1 block text-xs font-medium text-text-secondary"> {included}</span>}
        </h3>
        <p className="text-text-muted text-xs mb-4">{product.category}</p>
        <div className="mt-auto flex justify-between items-end">
          {product.priceDay === 0 ? (
            <span className="text-accent font-medium text-lg">무료</span>
          ) : (
            <div>
              <span className="text-text-muted text-sm line-through">{formatPrice(product.priceDay)}</span>
              <div className="flex items-baseline gap-1">
                <span className="text-accent font-medium text-xl">{formatPrice(prices.student)}</span>
                <span className="text-[11px] text-text-muted">/ 24h</span>
              </div>
              <span className="text-[10px] font-medium text-accent">학생 할인가</span>
              <div className="flex flex-wrap items-baseline gap-x-1 mt-0.5">
                <span className="whitespace-nowrap text-text-primary font-medium text-sm">{formatPrice(prices.business)}</span>
                <span className="whitespace-nowrap text-[10px] text-text-muted">사업자·프리랜서 할인가</span>
              </div>
            </div>
          )}
          <div aria-hidden="true" className="flex h-10 w-10 shrink-0 lg:hidden xl:flex items-center justify-center bg-bg-primary hover:bg-accent hover:text-white transition-colors rounded-lg text-text-muted">
            <span className="material-symbols-outlined !text-lg">arrow_forward</span>
          </div>
        </div>
      </div>
    </Link>
    {product.tag !== "입고예정" && <div className="mx-4 border-t border-divider py-1 xl:mx-6"><QuoteButton product={product} /></div>}
    </div>
  );
}
