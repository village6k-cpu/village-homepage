import { useQuote } from "@/lib/quote";
import { useRef, useState } from "react";
import { crewAd, friendUrl, inquiryTemplate, inquiryUrl, trackAction } from "@/lib/rental";
import { handoff } from "@/lib/quoteHandoff";

const yellow = "flex w-full justify-center rounded-xl bg-[#FAE100] py-4 font-bold text-[#3C1E1E] hover:bg-[#E6D000]";
const secondary = "inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent";

export default function RentalActions({ equipment, quote, series }: { equipment?: string; quote?: string; series?: boolean }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual" | "retry">("idle");
  const busy = useRef(false);
  const { referralCode } = useQuote();
  const template = quote || (equipment ? inquiryTemplate(equipment) + (referralCode ? "\n소개 코드: " + referralCode : "") : "");
  async function copy(chat: boolean) {
    if (busy.current) return;
    busy.current = true;
    try {
      const result = await handoff(template, chat, text => navigator.clipboard.writeText(text), () => {
        trackAction(quote ? "QuoteCopy" : "TemplateCopy");
        if (series) trackAction("SeriesCopy");
      }, () => {
        // 같은 창에서 이동해 비동기 복사 후 팝업이 차단되는 상황을 피한다.
        // 일반 링크는 문서의 click 핸들러에서만 측정한다.
        window.location.assign(inquiryUrl);
        trackAction("ChatClick");
      });
      setStatus(result);
    } finally { busy.current = false; }
  }

  return (
    <div data-rental-actions>
      {equipment && referralCode && <p className="mb-2 break-keep text-sm text-text-secondary">아래 ‘문의 양식 복사’를 누르면 소개 코드가 함께 복사됩니다.</p>}
      {status === "manual" && <div role="status" className="mb-3 text-sm">
        자동 복사가 안 됐어요. 아래 내용을 직접 복사한 뒤 카톡을 열어 주세요.
        <textarea readOnly aria-label="대여 문의 양식" onFocus={e => e.target.select()} value={template} rows={7} className="mt-2 w-full rounded-lg border border-divider bg-white p-3" />
      </div>}
      {(quote || (crewAd && equipment)) && status !== "manual" && status !== "retry"
        ? <button type="button" onClick={() => copy(true)} className={yellow}>{quote ? "견적 복사하고 카톡 열기" : "문의 양식 복사하고 카톡 열기"}</button>
        : <a href={inquiryUrl} target="_blank" rel="noopener noreferrer" className={yellow}>카톡으로 견적 문의</a>}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-x-5 text-sm font-medium">
        {template && <button type="button" className={secondary} onClick={() => copy(false)}>
          {quote ? "견적만 복사" : "문의 양식 복사"}
        </button>}
        <a href={friendUrl} target="_blank" rel="noopener noreferrer" className={secondary}>카카오톡 채널 추가</a>
      </div>
      {status === "retry" && <p role="status" className="text-sm">복사됐어요. 위 버튼으로 카톡을 열어 주세요.</p>}
      {status === "copied" && <p role="status" className="text-sm">
        {quote ? "견적을 복사했어요. 카톡에 붙여넣고 보내주세요." : "복사했어요. 카톡에 붙여넣고 수량과 일정 등을 채워 주세요."}
      </p>}
    </div>
  );
}
