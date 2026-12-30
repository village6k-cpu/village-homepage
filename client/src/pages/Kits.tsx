import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductImage from "@/components/ProductImage";
import { fieldGuides } from "@/lib/fieldGuides";
import { kitRows, kits, mergeItems, parseRepeat } from "@/lib/kits";
import { formatPrice, splitProductTitle } from "@/lib/products";
import { updateQuote, useQuote } from "@/lib/quote";
import { newCustomerBenefit, referrerBenefit } from "@/lib/referral";
import { trackAction } from "@/lib/rental";
import NotFound from "./NotFound";

function Selection({ items, repeat = false, team = false }: { items: Record<number, number>; repeat?: boolean; team?: boolean }) {
  const [, go] = useLocation();
  const q = useQuote();
  const { rows, daily } = kitRows(items);
  return <div className="grid gap-8 lg:grid-cols-[1fr_21rem] lg:gap-16">
    <div>
      {rows.map(({ product: p, qty }) => <Link key={p.id} href={"/product/"+p.id} className="group flex items-center gap-3 border-b border-divider py-4 sm:gap-5">
        <div className="h-16 w-16 shrink-0 rounded-xl bg-white p-1 sm:h-24 sm:w-32 sm:p-3"><ProductImage product={p} decorative /></div>
        <div className="flex-1 break-keep text-sm font-semibold group-hover:text-accent sm:text-base">{splitProductTitle(p.name)[0]}
          <div className="mt-1 text-xs font-normal text-text-secondary">{formatPrice(p.priceDay)} × {qty}</div></div>
        <strong className="text-sm sm:text-base">{formatPrice(p.priceDay*qty)}</strong>
      </Link>)}
    </div>
    <aside className="h-fit rounded-2xl bg-white p-6 lg:mt-4">
      <h2 className="text-sm text-text-secondary">24시간 기본 대여료 합계 · 부가세 별도</h2>
      <p className="mb-5 mt-1 text-2xl font-bold">{formatPrice(daily)}</p>
      <button className="w-full rounded-xl bg-tag-dark px-3 py-4 font-bold text-white" onClick={() => {
        updateQuote({items:mergeItems(q.items,items)});
        go("/quote");
        trackAction(team ? "TeamAdd" : repeat ? "RepeatAdd" : "PackageAdd");
      }}>{team ? "공유받은 장비 견적에 담기" : repeat ? "지난 구성으로 견적 담기" : "전체 구성 견적 담기"}</button>
      <p className="mt-3 break-keep text-sm leading-relaxed text-text-secondary">
        {Object.keys(q.items).length > 0 && "기존 견적은 유지하고, 같은 장비는 더 많은 수량으로 맞춰요. "}
        견적에서 장비와 수량을 바꾸고 대여 일정과 할인을 선택하세요. 재고와 최종 금액은 카톡으로 확인해 주세요.
      </p>
    </aside>
  </div>;
}

function Invitation() {
  const [, go] = useLocation();
  const code = /^#v1=([a-f0-9]{20})$/.exec(window.location.hash)?.[1];
  const [copied, setCopied] = useState(false);
  return <>
    <h1 className="text-2xl font-bold sm:text-3xl">빌리지 소개 할인</h1>
    <div className="accent-line mb-8 mt-3" />
    <h2 className="text-lg font-bold">{newCustomerBenefit}</h2>
    <p className="mt-2 text-sm leading-6 text-text-secondary">{referrerBenefit}을 받아요.<br/>신규 고객의 첫 대여가 확정되면 한 번씩 적립되며, 대여 한 건당 한 번 사용할 수 있어요.</p>
    {code ? <div className="mt-8 max-w-md border-t border-divider pt-6">
      <p className="text-sm font-semibold">소개 코드</p>
      <div className="flex flex-wrap items-center justify-between gap-2 py-2">
        <span className="select-all font-mono">{code}</span>
        <button className="text-sm underline underline-offset-4" onClick={async () => {
          try { await navigator.clipboard.writeText(code); setCopied(true); } catch { setCopied(false); }
        }}>{copied ? "복사 완료" : "코드 복사"}</button>
      </div>
      <p className="my-4 text-sm leading-6 text-text-secondary">아래 버튼을 누르면 이 탭에서 복사하는 문의 양식과 견적에 코드가 들어갑니다. 카톡 대화창에 붙여넣어 주세요. 첫 대여 여부와 코드를 확인한 뒤 할인이 적용됩니다.</p>
      <button className="w-full rounded-xl bg-tag-dark p-4 font-bold text-white" onClick={() => {
        updateQuote({ referral:true, referrer:false, referralCode:code });
        go("/#products");
        trackAction("InviteStart");
      }}>소개 코드로 장비 둘러보기</button>
    </div> : <p className="my-6">소개 링크를 다시 열거나 첫 예약 때 소개자 이름을 알려주세요.</p>}
    <Link href="/#products" onClick={() => { if (code) updateQuote({referral:false,referralCode:undefined}); }} className="mt-5 inline-block text-sm underline underline-offset-4">코드 없이 장비 보기</Link>
  </>;
}

export default function Kits() {
  const [path] = useLocation();
  const kit = kits.find(k => path === "/packages/"+k.slug);
  const guide = kit && fieldGuides.find(g => g.rentalExample?.slug === kit.slug);
  const repeat = path === "/rebook" ? parseRepeat(window.location.hash) : null;
  if (path.startsWith("/packages/") && !kit) return <NotFound />;
  const team = path === "/rebook" && new URLSearchParams(window.location.search).get("view") === "team";
  const title = team ? "공유받은 장비 목록" : path === "/rebook" ? "지난 구성 다시 담기" : kit?.title || "촬영별 패키지";
  return <div className="bg-bg-primary text-text-primary">
    <Header />
    <main className="mx-auto min-h-screen max-w-6xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      {path === "/invite" ? <Invitation /> : <>
        {kit && <Link href="/packages" className="mb-5 inline-block text-sm text-text-secondary hover:text-accent">← 촬영별 패키지</Link>}
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        <div className="accent-line mb-5 mt-3" />
        {path === "/rebook" ? repeat ? <>
          <p className="mb-4 text-sm text-text-secondary">{team ? "장비와 수량만 공유됐어요. 견적에 담은 뒤 필요한 장비와 일정을 조정하세요." : "이전 일정과 할인은 가져오지 않아요. 현재 대여료로 다시 계산합니다."}</p>
          <Selection items={repeat} repeat team={team} />
        </> : <p>{team ? "공유 링크를 확인할 수 없어요. 보낸 분께 장비 목록을 다시 요청해 주세요." : "구성을 확인할 수 없습니다. 내 예약에서 전체 장비 목록을 복사해 카톡으로 문의해 주세요."}</p> :
        kit ? <>
          <p className="mb-2 font-semibold">{kit.brief}</p>
          <p className="mb-5 max-w-2xl break-keep text-sm leading-relaxed text-text-secondary">{kit.note}</p>
          <Selection items={kit.items} />
          {guide && <Link href={"/guide/" + guide.id} className="mt-6 inline-block break-keep text-sm underline underline-offset-4">{guide.title} 읽기 →</Link>}
          {kit.slug === "concert" && <Link href="/camcorder" className="mt-6 inline-block underline underline-offset-4">캠코더 3종 비교하기 →</Link>}
        </> : <>
          <p className="mb-7 break-keep text-sm leading-6 text-text-secondary">촬영에 맞는 구성을 골라 필요한 장비만 남겨보세요. 금액은 24시간 기준이며 부가세는 별도입니다.</p>
          <div className="grid gap-x-12 lg:grid-cols-2">
            {kits.map(k => <Link href={"/packages/"+k.slug} key={k.slug}
              className="group flex items-center gap-4 border-t border-divider py-5 sm:gap-6">
              <div className="h-24 w-24 shrink-0 rounded-xl bg-white p-2 sm:h-32 sm:w-36 sm:p-4"><ProductImage product={k.hero} decorative /></div>
              <div className="min-w-0 flex-1">
                <h2 className="flex items-center justify-between gap-1 break-keep font-bold group-hover:text-accent sm:text-lg">{k.title}<ArrowRight className="shrink-0" size={16} /></h2>
                <p className="my-1.5 break-keep text-sm text-text-secondary">{k.brief}</p>
                <strong className="text-sm">{formatPrice(k.daily)}</strong><span className="ml-2 text-xs text-text-secondary">{k.rows.length}종</span>
              </div>
            </Link>)}
          </div>
        </>}
      </>}
    </main>
    <Footer />
  </div>;
}
