import { products } from "./products";

export const camcorders = [
  { id: 21, name: "AX-700", feature: "광학 12배 줌 · 고속 하이브리드 AF", use: "무대 위에서 움직이는 인물을 따라 초점을 잡을 때", specs: "https://www.sony.co.kr/electronics/handycam-camcorders/fdr-ax700/specifications" },
  { id: 16, name: "AX43A", feature: "광학 20배 줌 · 광학식 손떨림 보정", use: "멀리 있는 피사체를 삼각대 없이 촬영할 때", specs: "https://www.sony.co.uk/electronics/support/memory-camcorders-fdr-ax-series/fdr-ax43a/specifications" },
  { id: 7, name: "Z90", feature: "광학 12배 줌 · HD-SDI 출력", use: "행사 영상을 SDI로 중계 장비에 보낼 때", specs: "https://pro.sony/en_GB/products/handheld-camcorders/pxw-z90" },
].map(c => ({ ...c, product: products.find(p => p.id === c.id)! }));
export const includedKit = "메모리 1개 · 배터리 2개 포함";
