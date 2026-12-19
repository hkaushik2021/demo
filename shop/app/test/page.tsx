import { getShopData } from "@/lib/sheets";

export default async function TestPage() {
  const result = await getShopData();

  if (!result.ok) {
    return (
      <main className="mx-auto max-w-2xl p-8">
        <h1 className="font-heading text-2xl text-plum">Sheet connection test</h1>
        <p className="mt-4 rounded-lg border border-gold/50 bg-gold/10 p-4 text-foreground">
          {result.error}
        </p>
      </main>
    );
  }

  const { products, settings } = result.data;

  return (
    <main className="mx-auto max-w-3xl p-8 space-y-10">
      <h1 className="font-heading text-2xl text-plum">Sheet connection test</h1>

      <section>
        <h2 className="font-heading text-xl text-plum mb-3">
          Settings ({Object.keys(settings).length} values)
        </h2>
        <pre className="whitespace-pre-wrap rounded-lg bg-white/60 p-4 text-sm">
{JSON.stringify(settings, null, 2)}
        </pre>
      </section>

      <section>
        <h2 className="font-heading text-xl text-plum mb-3">
          Products ({products.length} visible)
        </h2>
        <ul className="space-y-3">
          {products.map((p) => (
            <li key={p.id} className="rounded-lg bg-white/60 p-4">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-semibold">
                  #{p.id} {p.name}
                </span>
                {p.isNew && (
                  <span className="rounded bg-gold px-2 py-0.5 text-xs font-semibold text-plum">
                    New
                  </span>
                )}
                {p.soldOut && (
                  <span className="rounded bg-plum px-2 py-0.5 text-xs font-semibold text-cream">
                    Sold out
                  </span>
                )}
                {p.discountPercent !== null && (
                  <span className="rounded bg-gold/30 px-2 py-0.5 text-xs font-semibold text-plum">
                    {p.discountPercent}% off
                  </span>
                )}
              </div>
              <div className="mt-1 text-sm">
                {p.salePrice !== null ? (
                  <>
                    <span className="mr-2 line-through text-foreground/50">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                    <span className="font-semibold text-plum">
                      ₹{p.salePrice.toLocaleString("en-IN")}
                    </span>
                  </>
                ) : (
                  <span>₹{p.price.toLocaleString("en-IN")}</span>
                )}
              </div>
              <div className="text-sm text-foreground/70">
                Sizes: {p.sizes.join(", ") || "—"}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
