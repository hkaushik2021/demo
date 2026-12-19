import type { Settings } from "@/lib/types";

export default function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="mt-auto flex flex-wrap justify-between gap-4 bg-[#2A1A22] px-6 py-8 text-[15px] text-[#F3E9E4] sm:px-16">
      <div className="flex flex-col gap-1.5">
        <span className="font-semibold">{settings.shopName}</span>
        <span>{settings.address}</span>
        <span>GSTIN: {settings.gstin}</span>
      </div>
      <span>WhatsApp: {settings.whatsappNumber} · Orders confirmed on WhatsApp</span>
    </footer>
  );
}
