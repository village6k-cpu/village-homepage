import { products, type Product } from "./products";
import { productComponents } from "./productComponents";

export const rentable = (p: Product) => p.priceDay > 0 && p.tag !== "입고예정" && !/렌탈 일시 중지/.test(p.name);
const catalog = new Map(products.filter(rentable).map(p => [p.id, p]));
type Items = Record<number, number>;
export function mergeItems(current: Items, added: Items) {
  const next = { ...current };
  for (const [id, qty] of Object.entries(added)) next[+id] = Math.max(next[+id] || 0, qty);
  return next;
}

export function parseRepeat(hash: string): Items | null {
  if (!/^#v1=\d{1,4}x[1-9]\d{0,2}(,\d{1,4}x[1-9]\d{0,2}){0,99}$/.test(hash)) return null;
  const items: Items = {};
  for (const row of hash.slice(4).split(",")) {
    const [id, qty] = row.split("x").map(Number);
    if (!catalog.has(id) || items[id]) return null;
    items[id] = qty;
  }
  return items;
}

// 공유·저장은 장비 번호와 수량만 사용한다. 복원할 수 없는 품목이 있으면 전체 생성을 중단한다.
export function kitHash(items: Items) {
  const hash = "#v1=" + Object.entries(items).map(([id,qty]) => id + "x" + qty).join(",");
  return parseRepeat(hash) ? hash : null;
}

export function kitLink(items: Items) {
  const hash = kitHash(items);
  return hash ? "https://www.village6k.co.kr/rebook?view=team" + hash : null;
}

export function kitRows(items: Items) {
  const rows = Object.entries(items).map(([id, qty]) => {
    const product = catalog.get(+id);
    if (!product) throw new Error("대여 목록 확인 필요 " + id);
    return { product, qty };
  });
  const priority = (id: number) => [7,16,21,70,71,73,179].includes(id) ? 0 : [106,107,150].includes(id) ? 1 : 2;
  rows.sort((a,b) => priority(a.product.id)-priority(b.product.id));
  return { rows, daily: rows.reduce((total, r) => total + r.product.priceDay * r.qty, 0) };
}
function kit(slug: string, title: string, brief: string, note: string, cover: number, items: Items) {
  const { rows, daily } = kitRows(items);
  const hero = rows.find(r => r.product.id === cover)!.product;
  return { slug, title, brief, note, items, hero, rows, daily };
}
export const kits = [
  kit("interview", "인터뷰 촬영", "한 사람의 표정과 목소리를 담는 고정 촬영", "마이크를 옷깃에 달고 녹음 레벨을 확인하세요. 실내가 어둡다면 조명과 스탠드도 함께 문의해 주세요.", 71, {71:1,106:1,99:1,105:1}),
  kit("youtube", "유튜브 2인 촬영", "두 사람을 한 화면에 담고 목소리는 각각 녹음", "카메라 한 대와 무선 마이크 두 세트 구성입니다. 두 채널을 연결할 수 있도록 오디오 핸들과 케이블을 상담 때 확인해 주세요.", 105, {71:1,106:1,99:1,105:2}),
  kit("music-video", "뮤직비디오 촬영", "움직이는 인물을 따라가며 배경에 색을 더하는 촬영", "짐벌은 렌즈를 장착하고 균형을 맞춰 주세요. 튜브 조명을 세워 쓰려면 고정 방법을 미리 알려주세요.", 26, {71:1,106:1,26:1,33:1}),
  kit("short-film", "단편영화·졸업작품", "대사와 현장음을 따로 녹음하는 소규모 영화 촬영", "FX6 풀세트에 삼각대와 모니터가 포함돼요. 녹음용 메모리와 케이블, 전원 구성을 확인하고 학생 할인도 문의해 주세요.", 179, {179:1,106:1,119:1,120:1,48:1}),
  kit("concert", "콘서트·팬사인회", "좌석에서 무대를 당겨 찍는 캠코더와 미니 삼각대", "캠코더에 배터리 2개와 메모리 1개가 포함돼요. 행사장의 촬영·삼각대 반입 규정과 좌석 거리를 먼저 확인해 주세요.", 21, {21:1,59:1}),
  kit("wedding", "웨딩 서브 촬영", "본식 중 하객과 가족의 표정을 멀리서 담는 보조 카메라", "모노포드는 손으로 지지하면서 사용하세요. 촬영 위치가 버진로드와 가깝다면 24–70mm 렌즈로 변경해 보세요.", 107, {70:1,107:1,72:1}),
  kit("event", "기업 행사 스케치", "이동 촬영과 짧은 현장 인터뷰를 한 대로", "줌렌즈와 무선 마이크를 함께 구성했어요. 행사장 음향 장비에서 소리를 받으려면 단자 종류를 미리 알려주세요.", 70, {70:1,150:1,8:1}),
  kit("live", "라이브 스트리밍", "두 대의 캠코더로 전체 화면과 발표자 화면 전환", "송출용 컴퓨터, 인터넷, 음향과 HDMI 케이블은 별도 준비가 필요해요. 설치 거리와 출력 설정을 상담 후 리허설해 주세요.", 181, {7:2,99:2,181:1}),
];
const groups: [number[], RegExp][] = [
  [[4,41,59,72,93,96,97,98,99,197], /삼각대|트라이|셔틀러|모노포드/],
  [[8,57,105,118,119], /마이크|UWP/i],
  [[69,78,92,106,107,149,150,161,162,163,164,165,166], /24-70|28-135|24-105|70-200/],
  [[26,85,111,123], /로닌|짐벌/],
  [[22,23,53,64,66,67,74,80,81], /조명/],
];
export function suggestions(items: Items, focus?: number) {
  const selected = Array.from(new Set([...Object.keys(items).map(Number), ...(focus ? [focus] : [])]));
  const has = (...ids: number[]) => ids.some(id => selected.includes(id));
  const contains = (pattern: RegExp) => selected.some(id => productComponents[id]?.some(c => pattern.test(c.name)));
  const sources = focus ? [focus] : selected;
  const proposed = sources.flatMap(id => {
    if ([70,71,194].includes(id)) return [106,99,105,26,22];
    if ([73,95,112,170,179,182].includes(id)) return [106,99,105,22];
    if ([161,162,163,164,165,166,106,150,149].includes(id)) return [99,105,22];
    if ([7,16,21].includes(id)) return id === 7 ? [99,105] : [59,8];
    if ([17,24,60,61,69,107].includes(id)) return [72];
    if ([8,105,119,120,121].includes(id)) return [184];
    if ([22,23,53].includes(id)) return [145];
    return [];
  });
  const result: Product[] = [];
  for (const id of Array.from(new Set(proposed))) {
    const product = catalog.get(id);
    if (!product || has(id) || (id === 106 && has(17,24,60,61,168,169))) continue;
    const family = groups.find(([members]) => members.includes(id));
    if (family && (has(...family[0]) || contains(family[1]) || result.some(p => family[0].includes(p.id)))) continue;
    if (id === 145 && contains(/C스탠드/)) continue;
    result.push(product);
  }
  return result.slice(0,3);
}
