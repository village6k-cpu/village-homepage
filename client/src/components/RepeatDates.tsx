import { Plus } from "lucide-react";
import type { Quote } from "@/lib/quote";
import { formatPrice } from "@/lib/products";
import { maxExtraDates, repeatDetails, type Session } from "@/lib/repeatDates";

type Props = { quote: Quote; sessions: Session[]; onChange: (dates: Session[]) => void };
const input = "mt-1 block w-full min-w-0 rounded-lg border border-divider bg-white p-3 text-base focus:border-accent";

export default function RepeatDates({ quote, sessions, onChange }: Props) {
  const { error, lines, total, combined } = repeatDetails(quote, sessions);
  function replace(index: number, change: Partial<Session>) {
    onChange(sessions.map((s, i) => i === index ? { ...s, ...change } : s));
  }
  return <div className="mt-2 min-w-0 break-keep text-sm">
    {sessions.length > 0 && <p className="py-2 leading-relaxed text-text-secondary">
      같은 장비를 매번 반납하고 다시 빌릴 때 사용하세요. 장기 할인은 일정별로 계산하고 쿠폰과 소개 할인은 첫 일정에만 반영해요.
    </p>}
    {sessions.map(({ start, end }, i) => <div key={i} className="border-t border-divider pb-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">추가 일정 {i + 1}</h3>
        <button type="button" className="min-h-11 px-1 text-text-secondary hover:text-accent"
          aria-label={"추가 일정 " + (i + 1) + " 삭제"} onClick={() => onChange(sessions.filter((_, n) => n !== i))}>삭제</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0">대여 시작<input type="datetime-local" className={input}
          aria-label={"추가 일정 " + (i + 1) + " 대여 시작"} value={start} onChange={e => replace(i, { start: e.target.value })} /></label>
        <label className="min-w-0">반납<input type="datetime-local" className={input}
          aria-label={"추가 일정 " + (i + 1) + " 반납"} value={end} onChange={e => replace(i, { end: e.target.value })} /></label>
      </div>
    </div>)}
    {sessions.length < maxExtraDates && <button type="button" className="inline-flex min-h-11 items-center gap-1 font-semibold hover:text-accent"
      onClick={() => onChange([...sessions, { start: "", end: "" }])}><Plus size={16} />다른 촬영일 추가</button>}
    <div role="status" className="tabular-nums">
      {error && <p className="text-accent">{error}</p>}
      {total !== null && <>
        {lines.map(line => <p key={line} className="mt-1 text-text-secondary">{line}</p>)}
        <p className="mt-2 font-bold">전체 {sessions.length + 1}회 예상액 · 부가세 포함 {formatPrice(total)}</p>
        {combined !== null && <p className="mt-1">첫 일정에 소개 5%까지 적용 시 전체 {formatPrice(combined)}</p>}
      </>}
    </div>
  </div>;
}
