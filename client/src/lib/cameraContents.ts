import { productComponents } from "./productComponents";
import type { Product } from "./products";

// 리더기를 메모리 카드에 합산하지 않는다. 모델별로 다른 규격을 일괄 표기하지 않는다.
export function cameraContents(product: Product) {
  const parts = productComponents[product.id] || [];
  const memory = parts.filter(c => /(?:CF-[AB]|XQD|AV PRO CF)\s*\d+/.test(c.name))
    .map(c => c.name.replace(/^소니 /, "") + " " + c.qty + "장");
  if (parts.some(c => /메모리\s*\*1\s*\/\s*배터리\s*\*2/.test(c.name))) return "메모리 1개 · 배터리 2개 포함";
  const battery = parts.find(c => /^(NP-FZ100|V마운트 배터리(?:\(SWIT\))?)$/.test(c.name));
  if (battery) memory.push("배터리 " + battery.qty + "개");
  if (memory.length) return memory.join(" · ") + " 포함";
  return product.name.match(/\(([^()]*메모리[^()]*포함)\)/)?.[1] || "출고 구성품은 예약 전 카톡으로 확인해 주세요";
}
