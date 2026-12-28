import { Link } from "wouter";
import { Plus } from "lucide-react";
import { suggestions } from "@/lib/kits";
import { formatPrice, splitProductTitle } from "@/lib/products";
import { setQuantity, useQuote } from "@/lib/quote";
import { trackAction } from "@/lib/rental";
import ProductImage from "./ProductImage";

export default function RelatedGear({ focus }: { focus?: number }) {
  const q = useQuote();
  const list = suggestions(q.items, focus);
  if (!list.length) return null;
  return <section className="my-8 border-y border-divider py-5">
    <h2 className="font-bold">함께 대여하는 장비</h2>
    <p className="mt-1 text-xs text-text-secondary">별도 대여료 · 24시간 기준, 부가세 별도</p>
    <div className={focus ? "mt-3 grid gap-x-8 lg:grid-cols-3" : "mt-2"}>
      {list.map(p => <div key={p.id} className="flex items-center gap-3 py-2">
        <Link href={"/product/"+p.id} className="flex flex-1 items-center gap-3 hover:text-accent">
          <div className="h-14 w-16 shrink-0 rounded-lg bg-white p-1"><ProductImage product={p} decorative /></div>
          <div className="break-keep text-sm font-medium">{splitProductTitle(p.name)[0]}
            <span className="block text-xs text-text-secondary">{formatPrice(p.priceDay)}</span></div>
        </Link>
        <button aria-label={p.name+" 추가"} className="flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold hover:text-accent"
          onClick={() => { setQuantity(p,1); trackAction("RelatedAdd"); }}><Plus size={15}/>담기</button>
      </div>)}
    </div>
    {focus && <Link href="/quote" className="mt-3 inline-block text-sm underline underline-offset-4">담은 장비와 견적 확인 →</Link>}
  </section>;
}
