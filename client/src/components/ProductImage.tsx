import type { Product } from "@/lib/products";

const DEFAULT_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' fill='%23F5F3EF'%3E%3Crect width='400' height='300'/%3E%3Ctext x='200' y='150' text-anchor='middle' dy='.3em' fill='%23999999' font-size='14' font-family='sans-serif'%3ENo Image%3C/text%3E%3C/svg%3E";

type Props = {
  product: Product;
  className?: string;
  eager?: boolean;
  decorative?: boolean;
};

export default function ProductImage({ product, className = "", eager, decorative }: Props) {
  // 원본 세트 사진의 해당 렌즈 한 줄만 표시한다. 바깥 화면 비율이 바뀌어도 옆 품목이 보이지 않게 한다.
  if (product.zoomLensCenter) return (
    <svg className={"h-full w-full " + className} viewBox="0 0 400 222"
      aria-hidden={decorative} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : product.name}>
      <svg width="400" height="222" overflow="hidden">
        <image href={product.image} x="-150" y={111 - product.zoomLensCenter} width="714" height="942" />
      </svg>
    </svg>
  );
  const loading = eager ? "eager" : "lazy";
  // 기존 캠코더 PNG 안쪽의 큰 여백을 표시 영역에서만 제외한다.
  const scale = product.id === 16 ? "scale-[2.55]" : product.id === 7 ? "scale-[1.75]" : "";
  return (
    <span className={`flex h-full w-full items-center justify-center ${scale ? "overflow-hidden" : ""} ${className}`}>
      <img src={product.image || DEFAULT_IMG} alt={decorative ? "" : product.name} loading={loading}
        className={`h-full object-contain ${scale} ${product.lensImage ? "w-1/2" : "w-full"}`} />
      {product.lensImage && (
        <img src={product.lensImage} alt="" loading={loading} className="h-full w-1/2 object-contain" />
      )}
    </span>
  );
}
