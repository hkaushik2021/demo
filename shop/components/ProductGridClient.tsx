"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

type Filter = "all" | "10" | "20" | "30" | "none";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All dresses" },
  { value: "10", label: "10% off or more" },
  { value: "20", label: "20% off or more" },
  { value: "30", label: "30% off or more" },
  { value: "none", label: "No discount" },
];

function matchesFilter(p: Product, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "none") return p.discountPercent === null;
  return p.discountPercent !== null && p.discountPercent >= Number(filter);
}

export default function ProductGridClient({
  products,
  itemsPerPage,
}: {
  products: Product[];
  itemsPerPage: number;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [visibleCount, setVisibleCount] = useState(itemsPerPage);

  const sorted = useMemo(
    () =>
      [...products].sort((a, b) => {
        if (!a.dateAdded && !b.dateAdded) return 0;
        if (!a.dateAdded) return 1;
        if (!b.dateAdded) return -1;
        return b.dateAdded.localeCompare(a.dateAdded);
      }),
    [products]
  );

  const filtered = useMemo(
    () => sorted.filter((p) => matchesFilter(p, filter)),
    [sorted, filter]
  );

  const visible = filtered.slice(0, visibleCount);

  const handleFilter = (value: Filter) => {
    setFilter(value);
    setVisibleCount(itemsPerPage);
  };

  return (
    <>
      <section id="new" className="flex flex-wrap items-baseline gap-4 px-6 pt-6 sm:px-16">
        <h2 className="font-heading text-2xl font-medium">New today</h2>
        <span className="text-sm text-foreground/70">Photos change daily</span>
      </section>

      <section className="flex flex-wrap items-center gap-3 px-6 pt-4 sm:px-16">
        <span className="mr-1 text-[15px] font-medium">Show dresses by discount:</span>
        {FILTERS.map((f) => {
          const count =
            f.value === "all"
              ? sorted.length
              : sorted.filter((p) => matchesFilter(p, f.value)).length;
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => handleFilter(f.value)}
              aria-pressed={active}
              className={`flex min-h-11 items-center rounded-full border px-5 text-[15px] font-medium ${
                active ? "border-plum bg-plum text-cream" : "border-plum bg-white text-plum"
              }`}
            >
              {f.label}
              {f.value === "all" ? ` (${count})` : ""}
            </button>
          );
        })}
      </section>

      <section
        id="grid"
        className="grid grid-cols-2 gap-6 px-6 py-8 sm:px-16 md:grid-cols-2 lg:grid-cols-4"
      >
        {visible.length === 0 ? (
          <p className="col-span-full text-foreground/70">No dresses match this filter.</p>
        ) : (
          visible.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)
        )}
      </section>

      {visibleCount < filtered.length && (
        <div className="flex justify-center pb-12">
          <button
            type="button"
            onClick={() => setVisibleCount((v) => v + itemsPerPage)}
            className="min-h-11 rounded-full border border-plum px-8 text-[15px] font-medium text-plum"
          >
            Load more
          </button>
        </div>
      )}
    </>
  );
}
