import { useState } from "react";
import { kitHash, kitLink, kitRows, mergeItems, parseRepeat } from "@/lib/kits";
import { updateQuote, useQuote } from "@/lib/quote";
import { inquiryUrl, trackAction } from "@/lib/rental";
import { splitProductTitle } from "@/lib/products";

const storage = "village-kits-v1";
function readKits(): string[] {
  try {
    const rows: unknown = JSON.parse(localStorage.getItem(storage) || "[]");
    return Array.isArray(rows) ? rows.filter(s => typeof s === "string" && parseRepeat(s)).slice(0, 8) : [];
  } catch { return []; }
}
const action = "min-h-10 text-sm font-medium underline underline-offset-4 hover:text-accent";

export default function KitTools() {
  const { items } = useQuote();
  const [saved, setSaved] = useState(readKits);
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState("");
  const hash = kitHash(items);
  const link = kitLink(items);
  const hasItems = Object.keys(items).length > 0;

  function persist(next: string[], message: string) {
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      setSaved(next);
      setStatus(message);
      return true;
    } catch { setStatus("이 브라우저에서는 저장이 어려워요. 공유 링크를 복사해 보관해 주세요."); return false; }
  }
  async function share() {
    if (!link) return;
    setManual("");
    try {
      await navigator.clipboard.writeText(link);
      setStatus("장비와 수량만 담은 링크를 복사했어요. 촬영팀에 보내주세요.");
      trackAction("TeamShare");
    } catch { setManual(link); setStatus("아래 링크를 직접 복사해 주세요."); }
  }

  return <>
    {hasItems && <div className="mt-3">
      {hash ? <div className="flex flex-wrap gap-x-5">
        <button type="button" className={action} onClick={share}>촬영팀에 공유할 링크 복사</button>
        <button type="button" className={action} disabled={saved.includes(hash)} onClick={() => {
          if (saved.length >= 8) { setStatus("구성은 8개까지 저장할 수 있어요. 사용하지 않는 구성을 먼저 삭제해 주세요."); return; }
          if (persist([hash,...saved], "이 기기의 브라우저에 장비와 수량을 저장했어요.")) trackAction("KitSave");
        }}>{saved.includes(hash) ? "이 기기에 저장됨" : "이 기기에 구성 저장"}</button>
      </div> : <p className="text-sm">현재 구성은 링크로 저장할 수 없어요. 아래에서 견적을 복사해 주세요.</p>}
      <p className="text-xs text-text-secondary">장비와 수량만 저장·공유됩니다. 일정과 할인은 포함되지 않아요.</p>
    </div>}
    <p role="status" className="mt-1 text-sm text-text-secondary">{status}</p>
    {manual && manual === link && <input readOnly aria-label="공유 링크" className="my-2 w-full rounded-lg border border-divider p-2" value={manual} onFocus={e=>e.target.select()} />}
    {!!saved.length && <details className="mt-3 border-b border-divider pb-3 text-sm">
      <summary className="cursor-pointer py-2 font-semibold">이 기기에 저장한 구성 {saved.length}개</summary>
      <p className="text-xs leading-5 text-text-secondary">기존 장비는 유지하고 겹치는 장비는 더 많은 수량으로 담아요. 금액은 현재 요금으로 계산됩니다.</p>
      {saved.map(key => {
        const stored = parseRepeat(key)!;
        return <div key={key} className="mt-3 border-t border-divider pt-3">
          <p className="break-keep leading-relaxed">{kitRows(stored).rows.map(({product,qty})=>splitProductTitle(product.name)[0]+" × "+qty).join(" · ")}</p>
          <div className="flex gap-6">
            <button type="button" className={action} onClick={() => {
              updateQuote({ items: mergeItems(items,stored) });
              setStatus("저장한 장비를 견적에 담았어요.");
              trackAction("RepeatAdd");
            }}>견적에 담기</button>
            <button type="button" className={action} onClick={()=>persist(saved.filter(s=>s!==key),"저장한 구성에서 삭제했어요.")}>저장 목록에서 삭제</button>
          </div>
        </div>;
      })}
    </details>}
  </>;
}

export function ListInquiry() {
  return <div className="mt-5 border-t border-divider pt-4 text-sm leading-relaxed">
    <p className="font-semibold">이미 장비 목록이 있으신가요?</p>
    <p className="mt-1 break-keep text-text-secondary">개인정보를 가린 엑셀이나 캡처와 대여·반납 시간을 카톡에 보내주세요. 오늘이나 내일 픽업은 재고와 시간을 먼저 확인해 드려요.</p>
    <a href={inquiryUrl} target="_blank" rel="noopener noreferrer" onClick={()=>trackAction("ListInquiry")} className={action + " inline-flex items-center"}>카톡으로 장비 목록 보내기 →</a>
  </div>;
}
