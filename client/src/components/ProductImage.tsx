import type { Product } from "@/lib/products";

const DEFAULT_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' fill='%23F5F3EF'%3E%3Crect width='400' height='300'/%3E%3Ctext x='200' y='150' text-anchor='middle' dy='.3em' fill='%23999999' font-size='14' font-family='sans-serif'%3ENo Image%3C/text%3E%3C/svg%3E";

type Props = {
  product: Product;
  className?: string;
  eager?: boolean;
  decorative?: boolean;
};

export default function ProductImage({ product, className = "", eager, decorative }: Props) {
  const loading = eager ? "eager" : "lazy";
  return (
    <span className={`flex h-full w-full items-center justify-center ${className}`}>
      <img src={product.image || DEFAULT_IMG} alt={decorative ? "" : product.name} loading={loading}
        className={`h-full object-contain ${product.lensImage ? "w-1/2" : "w-full"}`} />
      {product.lensImage && (
        <img src={product.lensImage} alt="" loading={loading} className="h-full w-1/2 object-contain" />
      )}
    </span>
  );
}
