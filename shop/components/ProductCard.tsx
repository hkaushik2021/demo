"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useCart } from "@/lib/cart";
import ProductImage from "./ProductImage";

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(
    product.sizes.length === 1 ? product.sizes[0] : null
  );
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (!selectedSize || product.soldOut) return;
    addItem({
      key: `${product.id}__${selectedSize}`,
      id: product.id,
      name: product.name,
      size: selectedSize,
      image: product.image1,
      unitPrice: product.price,
      salePrice: product.salePrice,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="flex flex-col gap-3">
      <div className="relative">
        <ProductImage src={product.image1} alt={product.name} priority={priority} />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.discountPercent !== null && (
            <span className="rounded-full bg-plum px-2.5 py-1 text-xs font-semibold text-cream">
              {product.discountPercent}% off
            </span>
          )}
        </div>
        {product.isNew && (
          <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-plum">
            New
          </span>
        )}
        {product.soldOut && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-foreground/50">
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-plum">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-base font-medium">{product.name}</h3>
        <div className="flex items-baseline gap-2 text-[15px]">
          {product.salePrice !== null ? (
            <>
              <span className="font-semibold text-plum">
                {formatINR(product.salePrice)}
              </span>
              <span className="text-foreground/70 line-through">
                {formatINR(product.price)}
              </span>
            </>
          ) : (
            <span className="font-semibold">{formatINR(product.price)}</span>
          )}
        </div>
      </div>

      {product.sizes.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose a size">
          {product.sizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedSize(size)}
              aria-pressed={selectedSize === size}
              className={`min-h-11 rounded-md border px-3 text-sm font-medium ${
                selectedSize === size
                  ? "border-plum bg-plum text-cream"
                  : "border-plum/30 bg-white text-plum"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        disabled={product.soldOut || !selectedSize}
        className="min-h-11 rounded-lg border border-plum font-medium text-plum disabled:cursor-not-allowed disabled:opacity-50 bg-white"
      >
        {product.soldOut ? "Sold out" : added ? "Added ✓" : "Add to cart"}
      </button>
    </article>
  );
}
