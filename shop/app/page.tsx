import { Suspense } from "react";
import { getSettingsCached } from "@/lib/sheets";
import ShopChrome from "@/components/ShopChrome";
import ProductGridSection from "@/components/ProductGridSection";
import GridSkeleton from "@/components/GridSkeleton";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";

export default async function Home() {
  const result = await getSettingsCached();

  if (!result.ok) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="font-heading text-2xl text-plum">Yashodanandan Poshak Bhandar</h1>
        <p className="max-w-md rounded-lg border border-gold/50 bg-gold/10 p-4">
          {result.error}
        </p>
      </main>
    );
  }

  const settings = result.data;

  return (
    <>
      <ShopChrome settings={settings} />
      <Suspense fallback={<GridSkeleton count={settings.itemsPerPage} />}>
        <ProductGridSection newTagDays={settings.newTagDays} itemsPerPage={settings.itemsPerPage} />
      </Suspense>
      <Footer settings={settings} />
      <BackToTop />
    </>
  );
}
