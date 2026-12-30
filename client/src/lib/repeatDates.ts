import { estimate, type Quote } from "./quote";
import { formatPrice } from "./products";

export type Session = { start: string; end: string };
export const maxExtraDates = 4;

function valid(value: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return false;
  const stamp = Date.parse(value + "Z");
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 16) === value;
}

const display = (date: string) => date.replace("T", " ");

export function repeatDetails(q: Quote, sessions: Session[]) {
  const empty = (error: string) => ({ error, lines: [] as string[], total: null, combined: null });
  if (!sessions.length) return empty("");
  if (sessions.length > maxExtraDates) return empty("추가 일정은 " + maxExtraDates + "개까지 입력할 수 있어요.");
  const first = estimate(q);
  if (!first.rows.length) return empty("먼저 대여할 장비를 담아 주세요.");

  // 첫 일정에만 일회성 할인이 있으므로 순서를 바꾸지 않는다. 추가 일정끼리는 날짜순으로 표시한다.
  const dates = [q, ...sessions].map(({ start, end }, i) => ({
    start, end, label: i ? "추가 일정 " + i : "첫 일정",
  }));
  for (const { start, end, label } of dates) {
    if (!valid(start)) return empty(label + "의 대여 시작 일시를 입력해 주세요.");
    if (!valid(end)) return empty(label + "의 반납 일시를 입력해 주세요.");
    if (end <= start) return empty(label + "의 반납 일시는 대여 시작보다 늦어야 합니다.");
    if (start < q.start) return empty(label + "이 첫 일정보다 빨라요. 가장 이른 일정을 첫 일정에 입력해 주세요.");
  }
  dates.sort((a, b) => a.start.localeCompare(b.start));
  for (let i = 1; i < dates.length; i++) {
    const prev = dates[i - 1], next = dates[i];
    if (next.start < prev.end) return empty(next.label + "의 대여 시작이 " + prev.label + "과 겹쳐요. 일시를 확인해 주세요.");
  }

  let total = first.gross;
  const lines = dates.slice(1).map(({ start, end }, index) => {
    const { days, gross } = estimate({ ...q, start, end, coupon: 0, referral: false });
    total += gross;
    return (index + 2) + "회차  " + display(start) + " ~ " + display(end) + " · " + days + "일 · " + formatPrice(gross);
  });
  const combined = first.combinedGross === undefined ? null : total - first.gross + first.combinedGross;
  return { error: "", lines, total, combined };
}

export function repeatEstimate(q: Quote, sessions: Session[]) {
  const { error, lines, total, combined } = repeatDetails(q, sessions);
  if (total === null) return { error, append: "", total };
  const append = [
    "", "", "같은 장비로 아래 일정도 각각 대여하고 싶습니다.",
    ...lines,
    "전체 " + (sessions.length + 1) + "회 예상액(부가세 포함) " + formatPrice(total),
    ...(combined === null ? [] : ["첫 일정에 소개 5%까지 적용 시 전체 " + formatPrice(combined)]),
    "각 일정의 대여 가능 여부와 최종 금액을 확인해 주세요.",
  ].join("\n");
  return { error, append, total };
}
