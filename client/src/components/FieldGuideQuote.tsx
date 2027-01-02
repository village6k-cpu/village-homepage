import React from "react";
import { Link } from "wouter";
import type { FieldGuide } from "../lib/fieldGuides";
import { kits } from "../lib/kits";
import { formatPrice, splitProductTitle } from "../lib/products";
import { emptyQuote, estimate } from "../lib/quote";

export default function FieldGuideQuote({ slug, days, budget, onKit }: NonNullable<FieldGuide["rentalExample"]> & { onKit?: () => void }) {
  const kit = kits.find((item) => item.slug === slug);
  if (!kit) return null;
  // 이 글의 예시만 계산하고 고객이 담은 장비, 일정, 할인은 유지한다.
  const quote = (base: number) => estimate({ ...emptyQuote, items: kit.items, days, base });
  const student = quote(30);
  const remaining = budget === undefined ? null : budget - student.gross;
  return (
    <section aria-labelledby="guide-quote-heading" className="mt-10 border-t border-divider pt-8">
      <h2 id="guide-quote-heading" className="text-xl font-bold">연속 {days * 24}시간 예상 대여료</h2>
      <p className="mt-3 break-keep text-sm leading-7 text-text-secondary">
        {kit.rows.map(({ product, qty }) => splitProductTitle(product.name)[0] + (qty > 1 ? ` × ${qty}` : "")).join(" · ")}
      </p>
      <dl className="my-4 space-y-2 text-sm leading-6">
        {[quote(0), quote(20), student].map(({ labels, gross }) => (
          <div key={labels} className="flex flex-wrap justify-between gap-x-3">
            <dt>{labels}</dt>
            <dd className="font-bold tabular-nums">{formatPrice(gross)}</dd>
          </div>
        ))}
      </dl>
      {remaining !== null && budget !== undefined && (
        <p className="mb-3 break-keep text-sm font-bold">
          학생 할인 적용 시 예산 {formatPrice(budget)}에서 {remaining < 0
            ? `${formatPrice(-remaining)}이 더 필요합니다.`
            : `${formatPrice(remaining)}이 남습니다.`}
        </p>
      )}
      <p className="break-keep text-sm leading-7 text-text-secondary">
        부가세 포함, 재방문·소개 할인 및 쿠폰을 제외한 금액입니다. 할인 증빙과 추가 장비, 재고는 예약 전에 확인해 주세요.
      </p>
      <Link onClick={onKit} href={`/packages/${kit.slug}`} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-accent hover:underline">
        {kit.title} 구성으로 견적 보기 <span aria-hidden="true">→</span>
      </Link>
      <p className="text-xs leading-6 text-text-secondary">패키지 가격은 24시간 기준입니다. 구성을 담은 뒤 내 견적에서 {days}일과 해당 할인을 선택하세요.</p>
    </section>
  );
}
