import { products, type Product } from "./products";
import { rentable } from "./kits";
import { emptyQuote, estimate } from "./quote";

export const crewTitle = "촬영팀 추가 장비 대여";
export const crewIntro = "인터뷰용 카메라 한 대부터 행사 촬영용 망원렌즈까지, 필요한 장비만 골라 홍대 매장에서 수령하세요.";

// 추천 순서만 지정하고 가격·대여 중지 여부는 기존 장비 목록에서 가져온다.
export const crewGear = [71, 70, 73, 106, 107, 105, 99]
  .map(id => products.find(p => p.id === id))
  .filter((p): p is Product => !!p && rentable(p));

export function dayPrice(product: Product, base: number) {
  return estimate({ ...emptyQuote, base, items: { [product.id]: 1 } }).gross;
}
