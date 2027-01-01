import { Link } from "wouter";
import { Check, Plus, ArrowRight } from "lucide-react";
import type { Product } from "@/lib/products";
import { setQuantity, useQuote } from "@/lib/quote";
import { trackAction } from "@/lib/rental";

export default function QuoteButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  const quote = useQuote();
  if (product.tag === "입고예정") return null;
  const style = "flex w-full items-center justify-center gap-1.5 min-h-11 text-sm font-semibold transition-colors hover:text-accent";
  return quote.items[product.id] ?
    <Link href="/quote" className={style + " text-accent"} aria-label={product.name + " 담김, 내 견적 보기"}>
      {compact ? <><Check size={15} /> 견적 보기</> : <><Check size={16} /> 내 견적 보기 <ArrowRight size={15} /></>}
    </Link> :
    <button type="button" className={style} aria-label={product.name + " 견적 담기"}
      onClick={() => { setQuantity(product, 1); trackAction("QuoteAdd"); }}>
      <Plus size={16} /> 견적 담기
    </button>;
}
