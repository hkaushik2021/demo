import Link from "next/link";
import BrandMark from "./BrandMark";

export default function SimpleHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-plum/15 bg-cream px-6 py-4 sm:px-16">
      <BrandMark />
      <Link
        href="/"
        className="flex min-h-11 items-center text-[15px] text-plum no-underline"
      >
        Continue shopping
      </Link>
    </header>
  );
}
