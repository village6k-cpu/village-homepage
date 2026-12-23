import { Link } from "wouter";
import { ArrowUpRight, MapPin } from "lucide-react";
import { products, formatPrice } from "@/lib/products";
import RentalActions from "./RentalActions";

const picks = [
  [71, "FX3"], [70, "A7S3"], [21, "AX-700"], [73, "FX6"],
] as const;

export default function RentalHero() {
  return (
    <section className="bg-[#212120] text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-9 sm:px-10 md:grid-cols-2 md:gap-12 md:py-14 lg:gap-20">
        <div>
          <Link href="/location" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#ff997f] hover:underline">
            <MapPin size={16} /> 홍대입구역 1번 출구 도보 3분
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">카메라·촬영장비 렌탈</h1>
          <p className="mt-4 mb-6 text-[15px] leading-relaxed text-white/80">
            장비명과 대여·반납 일시를 카톡으로 보내 주세요.<br />
            예약 가능한 장비와 견적을 안내해 드립니다.
          </p>
          <RentalActions />
          <Link href="/discount" className="mt-5 inline-flex flex-wrap items-center gap-1 text-sm text-white/85 hover:underline">
            학생 30% · 사업자 20% · 장기 최대 50% <ArrowUpRight size={16} />
          </Link>
        </div>
        <div>
          <div className="mb-3 flex items-center justify-between text-sm">
            <h2 className="font-bold">많이 찾는 카메라</h2>
            <span className="text-xs text-white/70">24시간 기본 대여료</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {picks.map(([id, label]) => {
              const p = products.find(x => x.id === id);
              if (!p) return null;
              return <Link key={id} href={`/product/${id}`}
                className="group relative overflow-hidden rounded-xl bg-white px-3 pb-3 pt-2.5 text-text-primary sm:px-4 sm:py-4">
                <ArrowUpRight size={17} className="absolute right-3 top-3 z-10 text-[#777] group-hover:text-accent" />
                <img src={p.image} alt={p.name} className="mx-auto h-16 w-3/4 scale-[2.3] object-contain transition-transform group-hover:scale-[2.45] sm:h-24" />
                <div className="relative mt-2 flex flex-wrap items-center justify-between gap-x-1">
                  <strong className="text-base">{label}</strong>
                  <span className="text-sm font-semibold">{formatPrice(p.priceDay)}</span>
                </div>
              </Link>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
