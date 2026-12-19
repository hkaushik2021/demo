import Image from "next/image";
import Link from "next/link";

export default function BrandMark() {
  return (
    <Link href="/" className="flex items-center gap-3 no-underline">
      <Image
        src="/logo.png"
        alt="Yashodanandan Poshak Bhandar logo"
        width={48}
        height={48}
        className="h-12 w-12 rounded-full object-cover"
        priority
      />
      <span className="flex flex-col leading-tight">
        <span className="font-heading text-xl font-semibold text-plum sm:text-2xl">
          Yashodanandan
        </span>
        <span className="text-[10px] font-medium tracking-[0.26em] text-foreground/70 uppercase sm:text-[11px]">
          Poshak Bhandar
        </span>
      </span>
    </Link>
  );
}
