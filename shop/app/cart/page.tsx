import { getShopData } from "@/lib/sheets";
import CartClient from "@/components/CartClient";

export default async function CartPage() {
  const result = await getShopData();

  if (!result.ok) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="font-heading text-2xl text-plum">Your cart</h1>
        <p className="max-w-md rounded-lg border border-gold/50 bg-gold/10 p-4">
          {result.error}
        </p>
      </main>
    );
  }

  return <CartClient products={result.data.products} settings={result.data.settings} />;
}
