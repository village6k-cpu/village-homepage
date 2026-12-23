import { useState } from "react";
import { Copy, MessageCircle, UserPlus } from "lucide-react";
import { friendUrl, inquiryTemplate, inquiryUrl, trackAction } from "@/lib/rental";

export default function RentalActions({ equipment }: { equipment?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const template = equipment ? inquiryTemplate(equipment) : "";
  async function copy() {
    try {
      await navigator.clipboard.writeText(template);
      setStatus("copied");
      trackAction("TemplateCopy");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className="space-y-3">
      {equipment && <>
        <button className="flex items-center justify-center gap-2 w-full rounded-xl border border-divider bg-white py-3 text-sm font-semibold hover:border-accent" onClick={copy}>
          <Copy size={16} /> 장비명이 담긴 문의 양식 복사
        </button>
        <div role="status" className="text-sm text-text-secondary">
          {status === "copied" && "복사했어요. 카톡에 붙여넣고 수량과 일정 등을 채워 주세요."}
          {status === "manual" && <>
            아래 양식을 직접 복사해 카톡에 붙여넣어 주세요.
            <textarea readOnly aria-label="대여 문의 양식" onFocus={e => e.target.select()} value={template} rows={7} className="mt-2 w-full rounded-lg bg-white p-3" />
          </>}
        </div>
      </>}
      <div className="flex flex-wrap gap-2 text-sm font-bold">
        <a href={inquiryUrl} target="_blank" rel="noopener noreferrer"
          className="flex flex-auto items-center justify-center gap-2 rounded-xl bg-[#FEE500] px-3 py-4 text-[#271900] hover:bg-[#f5d900]">
          <MessageCircle size={18} fill="currentColor" /> 카톡으로 견적 문의
        </a>
        <a href={friendUrl} target="_blank" rel="noopener noreferrer"
          className="flex flex-auto items-center justify-center gap-2 rounded-xl border border-current/40 px-3 py-4 hover:border-current">
          <UserPlus size={18} /> 채널 추가
        </a>
      </div>
    </div>
  );
}
