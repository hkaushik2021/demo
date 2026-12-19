import { getProductsCached } from "@/lib/sheets";
import ProductGridClient from "./ProductGridClient";

export default async function ProductGridSection({
  newTagDays,
  itemsPerPage,
}: {
  newTagDays: number;
  itemsPerPage: number;
}) {
  const result = await getProductsCached(newTagDays);

  if (!result.ok) {
    return (
      <section className="px-6 py-10 sm:px-16">
        <p className="mx-auto max-w-md rounded-lg border border-gold/50 bg-gold/10 p-4 text-center">
          {result.error}
        </p>
      </section>
    );
  }

  return <ProductGridClient products={result.data} itemsPerPage={itemsPerPage} />;
}
