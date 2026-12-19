"use client";

import Image from "next/image";
import type { Settings } from "@/lib/types";
import Header from "./Header";

export default function ShopChrome({ settings }: { settings: Settings }) {
  return (
    <>
      <div className="bg-plum px-6 py-2.5 text-center text-sm text-cream">
        {settings.bannerText}
      </div>

      <Header />

      <section className="relative overflow-hidden border-b-4 border-gold bg-[#3C1226]">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-20">
          <defs>
            <pattern id="diamonds" width="56" height="56" patternUnits="userSpaceOnUse">
              <path d="M28 4 L52 28 L28 52 L4 28 Z" fill="none" stroke="#E8B84A" strokeWidth="1" />
              <circle cx="28" cy="28" r="3" fill="#E8B84A" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#diamonds)" />
        </svg>
        <div className="relative flex flex-wrap items-center justify-between gap-10 px-6 py-14 sm:px-16">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-4" style={{ flexBasis: "420px" }}>
            <span className="text-sm font-semibold uppercase tracking-[0.28em] text-gold">
              Radhe Radhe
            </span>
            <h1 className="font-heading text-4xl font-medium leading-tight text-[#FBF1E4] sm:text-5xl">
              New dresses, fresh every day
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-[#EBDCD3]">
              Pick your favourites, add them to the cart, and send the whole order to us on
              WhatsApp in one tap.
            </p>
            <a
              href="#grid"
              className="flex min-h-[52px] items-center rounded-full bg-gold px-8 text-base font-semibold text-foreground no-underline"
            >
              Shop today&apos;s dresses
            </a>
          </div>
          <div className="flex-none rounded-[220px_220px_16px_16px] border-2 border-gold p-2.5">
            <div className="relative aspect-[3/4] w-[260px] overflow-hidden rounded-[210px_210px_8px_8px] bg-plum sm:w-[300px]">
              <Image
                src="/krishna.png"
                alt="Illustration of Krishna"
                fill
                sizes="(min-width: 640px) 300px, 260px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-center gap-3 bg-[#F6E3B0] px-6 py-3.5 text-center sm:px-16">
        <span className="font-semibold">
          Extra {settings.prepaidDiscountPercent}% off on every prepaid order
        </span>
        <span>Choose Prepaid at checkout and the discount is added automatically.</span>
      </section>
    </>
  );
}
