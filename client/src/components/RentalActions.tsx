import { useQuote } from "@/lib/quote";
import { useState } from "react";
import { friendUrl, inquiryTemplate, inquiryUrl, trackAction } from "@/lib/rental";

export default function RentalActions({ equipment, quote }: { equipment?: string; quote?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const { referralCode } = useQuote();
  const template = quote || (equipment ? inquiryTemplate(equipment) + (referralCode ? "\n소개 코드: " + referralCode : "") : "");
  async function copy() {
    try {
      await navigator.clipboard.writeText(template);
      setStatus("copied");
      trackAction(quote ? "QuoteCopy" : "TemplateCopy");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div data-rental-actions>
      {equipment && referralCode && <p className="mb-2 break-keep text-sm text-text-secondary">아래 ‘문의 양식 복사’를 누르면 소개 코드가 함께 복사됩니다.</p>}
      {quote && <button type="button" onClick={copy} className="mb-2 flex w-full justify-center rounded-xl bg-tag-dark py-3.5 font-bold text-white">
        {status === "copied" ? "견적 복사 완료" : "견적 복사하기"}
      </button>}
      <a href={inquiryUrl} target="_blank" rel="noopener noreferrer"
        className="flex w-full items-center justify-center rounded-xl bg-[#FAE100] py-4 font-bold text-[#3C1E1E] transition-colors hover:bg-[#E6D000]">
        카톡으로 견적 문의
      </a>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-x-5 text-sm font-medium">
        {equipment && (
          <button type="button" className="inline-flex min-h-11 items-center gap-1.5 hover:text-accent" onClick={copy}>
            <span className="material-symbols-outlined !text-base" aria-hidden="true">content_copy</span>
            문의 양식 복사
          </button>
        )}
        <a href={friendUrl} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center underline decoration-text-muted underline-offset-4 hover:text-accent">
          카카오톡 채널 추가
        </a>
      </div>
      {template && (
        <div role="status" className="text-sm text-text-secondary">
          {status === "copied" && (quote ? "카톡 대화창에 붙여넣고 보내주세요." : "복사했어요. 카톡에 붙여넣고 수량과 일정 등을 채워 주세요.")}
          {status === "manual" && <>
            아래 양식을 직접 복사해 카톡에 붙여넣어 주세요.
            <textarea readOnly aria-label="대여 문의 양식" onFocus={e => e.target.select()} value={template} rows={7} className="mt-2 w-full rounded-lg bg-white p-3" />
          </>}
        </div>
      )}
    </div>
  );
}
