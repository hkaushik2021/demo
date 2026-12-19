"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Product, Settings } from "@/lib/types";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import ProductImage from "./ProductImage";
import SimpleHeader from "./SimpleHeader";

type Payment = "prepaid" | "cod";

function validateName(value: string): string | null {
  return value.trim() ? null : "Name is required.";
}

function validatePhone(value: string): string | null {
  const cleaned = value.replace(/\s+/g, "");
  return /^(?:\+?91)?\d{10}$/.test(cleaned)
    ? null
    : "Enter a 10-digit phone number (optional +91).";
}

function validateAddress(value: string): string | null {
  return value.trim() ? null : "Delivery address is required.";
}

export default function CartClient({
  products,
  settings,
}: {
  products: Product[];
  settings: Settings;
}) {
  const { items, updateQty, removeItem, clear } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<Payment>("prepaid");
  const [touched, setTouched] = useState({ name: false, phone: false, address: false });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [orderSent, setOrderSent] = useState(false);

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const rows = useMemo(
    () =>
      items.map((item) => {
        const live = productMap.get(item.id);
        const available = !!live && !live.soldOut;
        const unitPrice = live?.price ?? item.unitPrice;
        const salePrice = live ? live.salePrice : item.salePrice;
        const effectivePrice = salePrice ?? unitPrice;
        return {
          item,
          available,
          reason: !live ? "hidden" : live.soldOut ? "sold_out" : null,
          name: live?.name ?? item.name,
          image: live?.image1 ?? item.image,
          unitPrice,
          salePrice,
          effectivePrice,
          linePrice: effectivePrice * item.qty,
        };
      }),
    [items, productMap]
  );

  const hasUnavailable = rows.some((r) => !r.available);

  const subtotal = rows
    .filter((r) => r.available)
    .reduce((sum, r) => sum + r.unitPrice * r.item.qty, 0);
  const discount = rows
    .filter((r) => r.available)
    .reduce((sum, r) => sum + (r.unitPrice - r.effectivePrice) * r.item.qty, 0);
  const discountedSubtotal = subtotal - discount;
  const prepaidDiscount =
    payment === "prepaid"
      ? Math.round((discountedSubtotal * settings.prepaidDiscountPercent) / 100)
      : 0;
  const total = discountedSubtotal - prepaidDiscount;

  const nameError = validateName(name);
  const phoneError = validatePhone(phone);
  const addressError = validateAddress(address);

  const showError = (field: "name" | "phone" | "address", error: string | null) =>
    (touched[field] || submitAttempted) && error ? error : null;

  const canCheckout =
    items.length > 0 &&
    !hasUnavailable &&
    !nameError &&
    !phoneError &&
    !addressError;

  const handleCheckout = () => {
    setSubmitAttempted(true);
    if (!canCheckout) return;

    const lines = [
      "New order from website",
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Address: ${address.trim()}`,
      "",
      "Items",
      ...rows
        .filter((r) => r.available)
        .map(
          (r, i) =>
            `${i + 1}. ${r.name} | Size ${r.item.size} | Qty ${r.item.qty} | ${formatINR(
              r.linePrice
            )}`
        ),
      "",
      `Subtotal: ${formatINR(subtotal)}`,
      `Discount: -${formatINR(discount)}`,
      payment === "prepaid"
        ? `Payment: Prepaid (extra ${settings.prepaidDiscountPercent}% off): -${formatINR(
            prepaidDiscount
          )}`
        : "Payment: Cash on delivery",
      `Total: ${formatINR(total)}`,
    ];

    const url = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setOrderSent(true);
  };

  const handleClear = () => {
    if (window.confirm("Clear your cart?")) {
      clear();
      setOrderSent(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <SimpleHeader />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <h1 className="font-heading text-2xl text-plum">Your cart is empty</h1>
          <p className="text-foreground/70">Add a few dresses you like and come back here.</p>
          <Link
            href="/"
            className="flex min-h-11 items-center rounded-full bg-plum px-6 text-[15px] font-medium text-cream no-underline"
          >
            Continue shopping
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <SimpleHeader />
      <main className="flex flex-wrap items-start gap-10 px-6 py-8 sm:px-16">
        <section className="min-w-0 flex-[999_1_560px] flex flex-col gap-5">
          <h1 className="font-heading text-3xl font-medium">Your cart</h1>

          {rows.map((r) => (
            <div
              key={r.item.key}
              className={`flex flex-wrap items-center gap-4 rounded-lg border p-4 ${
                r.available ? "border-plum/15 bg-white" : "border-red-300 bg-red-50"
              }`}
            >
              <div className="w-20 flex-none">
                <ProductImage src={r.image} alt={r.name} sizes="80px" />
              </div>
              <div className="min-w-0 flex-1 flex flex-col gap-1">
                <div className="text-base font-medium">{r.name}</div>
                {r.available ? (
                  <div className="text-sm text-foreground/70">
                    Size: {r.item.size}
                    {r.salePrice !== null ? " · discount applied" : ""}
                  </div>
                ) : (
                  <div className="text-sm font-medium text-red-700">
                    {r.reason === "sold_out"
                      ? "Sold out — please remove this item."
                      : "No longer available — please remove this item."}
                  </div>
                )}
              </div>
              {r.available && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={r.item.qty <= 1}
                    onClick={() => updateQty(r.item.key, Math.max(1, r.item.qty - 1))}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-plum/30 text-lg disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="min-w-5 text-center">{r.item.qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateQty(r.item.key, r.item.qty + 1)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-plum/30 text-lg"
                  >
                    +
                  </button>
                </div>
              )}
              {r.available && (
                <div className="w-28 text-right font-semibold">{formatINR(r.linePrice)}</div>
              )}
              <button
                type="button"
                onClick={() => removeItem(r.item.key)}
                className="flex min-h-11 items-center rounded-lg border border-plum/30 px-4 text-sm font-medium text-plum"
              >
                Remove
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={handleClear}
            className="flex min-h-11 items-center self-start text-sm font-medium text-foreground/70 underline"
          >
            Clear cart
          </button>
        </section>

        <aside className="w-full max-w-[440px] flex-1 flex flex-col gap-5 rounded-xl border border-plum/15 bg-white p-7">
          <h2 className="font-heading text-2xl font-medium">Checkout</h2>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm font-medium">
              Your name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              placeholder="Full name"
              className="h-11 rounded-lg border border-plum/30 px-3 text-[15px]"
            />
            {showError("name", nameError) && (
              <span className="text-sm text-red-700">{nameError}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="phone" className="text-sm font-medium">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
              placeholder="10-digit mobile number"
              className="h-11 rounded-lg border border-plum/30 px-3 text-[15px]"
            />
            {showError("phone", phoneError) && (
              <span className="text-sm text-red-700">{phoneError}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="address" className="text-sm font-medium">
              Delivery address
            </label>
            <textarea
              id="address"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, address: true }))}
              placeholder="House, street, city, pincode"
              className="resize-none rounded-lg border border-plum/30 px-3 py-2 text-[15px]"
            />
            {showError("address", addressError) && (
              <span className="text-sm text-red-700">{addressError}</span>
            )}
          </div>

          <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
            <legend className="mb-1.5 p-0 text-sm font-medium">Payment</legend>
            <label
              className={`flex min-h-11 items-start gap-2.5 rounded-lg border p-3 text-[15px] ${
                payment === "prepaid" ? "border-2 border-[#0B6B3A] bg-[#F1FAF4]" : "border-plum/30"
              }`}
            >
              <input
                type="radio"
                name="payment"
                checked={payment === "prepaid"}
                onChange={() => setPayment("prepaid")}
                className="mt-1"
              />
              <span>
                <span className="font-semibold">
                  Prepaid — extra {settings.prepaidDiscountPercent}% off
                </span>
                <br />
                <span className="text-sm text-foreground/70">
                  UPI, card or bank transfer. We send payment details on WhatsApp.
                </span>
              </span>
            </label>
            <label
              className={`flex min-h-11 items-start gap-2.5 rounded-lg border p-3 text-[15px] ${
                payment === "cod" ? "border-2 border-[#0B6B3A] bg-[#F1FAF4]" : "border-plum/30"
              }`}
            >
              <input
                type="radio"
                name="payment"
                checked={payment === "cod"}
                onChange={() => setPayment("cod")}
                className="mt-1"
              />
              <span>
                <span className="font-semibold">Cash on delivery</span>
                <br />
                <span className="text-sm text-foreground/70">No extra discount.</span>
              </span>
            </label>
          </fieldset>

          <div className="flex flex-col gap-2 border-t border-plum/15 pt-4 text-[15px]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount</span>
              <span>−{formatINR(discount)}</span>
            </div>
            {payment === "prepaid" && (
              <div className="flex justify-between font-medium text-[#0B6B3A]">
                <span>Prepaid extra {settings.prepaidDiscountPercent}% off</span>
                <span>−{formatINR(prepaidDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-semibold">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          {hasUnavailable && (
            <p className="text-sm font-medium text-red-700">
              Remove the unavailable item(s) above before checking out.
            </p>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={!canCheckout}
            className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-lg bg-[#0B6B3A] text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20l1.2-4.2A8 8 0 1 1 8.4 18.9L4 20z" />
            </svg>
            Checkout on WhatsApp
          </button>

          {orderSent && (
            <p className="text-sm font-medium text-[#0B6B3A]">
              Your order message is ready in WhatsApp. Please press Send there. We will confirm
              your order.
            </p>
          )}

          <p className="text-center text-xs text-foreground/70">
            Opens WhatsApp with your full order ready to send. We confirm payment and delivery
            there.
          </p>
          <p className="text-center text-xs text-foreground/70">
            {settings.shopName}, {settings.address}
            <br />
            GSTIN: {settings.gstin}
          </p>
        </aside>
      </main>
    </>
  );
}
