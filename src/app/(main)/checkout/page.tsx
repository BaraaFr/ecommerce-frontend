"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageOff, ShoppingBag } from "lucide-react";
import { useGetCartItems } from "@/hooks/useCartQuery";
import { toast } from "@/components/ui/toast";
import { usePlaceOrder } from "@/hooks/useOrderQuery";
import { money } from "@/lib/utils";
import OrderConfirmation from "@/components/core/checkout/checkoutConfirmation";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: cart, isLoading, error, refetch } = useGetCartItems();
  const { mutate: placeOrder, isPending: placingOrder } = usePlaceOrder();

  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);

  const items = Array.isArray(cart) ? cart : cart?.items ?? [];
  const cartTotal = items.reduce(
    (sum: number, item: any) =>
      sum + Number(item.variant?.price ?? 0) * item.quantity,
    0
  );
  const itemCount = items.reduce(
    (sum: number, item: any) => sum + item.quantity,
    0
  );

  const hasStockIssue = items.some(
    (item: any) => item.quantity > (item.variant?.stock ?? 0)
  );

  const handlePlaceOrder = () => {
    if (hasStockIssue || placingOrder || items.length === 0) return;
    placeOrder(undefined, {
      onSuccess: (res: any) => {
        if(res.success){
            toast.add({
                type:"success",
                description:"Order placed successfully!"
            })
            setConfirmedOrder(res.data);
        }
      },
      onError: (err: any) => {
        toast.add({
          description: err?.message ?? "Couldn't place your order. Try again.",
          type: "destructive",
        });
      },
    });
  };

  if (confirmedOrder) {
    return (
      <OrderConfirmation
        order={confirmedOrder}
        onContinueShopping={() => router.push("/products")}
      />
    );
  }

  if (error) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-10 flex flex-col items-center gap-4 text-center">
        <p className="text-[#5B6570]">Couldn't load your cart.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 space-y-4">
        <Skeleton className="h-8 w-40" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 flex flex-col items-center gap-3 text-center">
        <ShoppingBag className="h-10 w-10 text-[#E3DED2]" />
        <p className="text-[#5B6570]">
          Your cart is empty — nothing to check out.
        </p>
        <Button variant="outline" onClick={() => router.push("/products")}>
          Browse products
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-[#26313A]">
        Review your order
      </h1>

      <div className="rounded-xl border border-[#E3DED2] bg-white px-4">
        {items.map((item: any) => {
          const variant = item.variant;
          const product = variant?.product;
          const outOfStock = item.quantity > (variant?.stock ?? 0);

          return (
            <div
              key={item.id}
              className="flex gap-4 border-b border-[#E3DED2] py-4 last:border-b-0"
            >
              <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-[#E3DED2] bg-[#FFFCF7]">
                {product?.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageOff className="h-4 w-4 text-[#B8B0A0]" />
                  </div>
                )}
              </div>
              <div className="flex flex-1 items-center justify-between">
                <div>
                  <p className="font-medium text-[#26313A]">{product?.title}</p>
                  <p className="text-sm text-[#9A9284]">
                    {variant?.name} · Qty {item.quantity}
                  </p>
                  {outOfStock && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      Only {variant?.stock ?? 0} left — reduce quantity to
                      continue
                    </p>
                  )}
                </div>
                <p className="font-semibold text-[#26313A]">
                  {money(Number(variant?.price ?? 0) * item.quantity)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-xl border border-[#E3DED2] bg-[#FFFCF7] p-5">
        <div className="flex justify-between text-sm text-[#5B6570]">
          <span>
            Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
          </span>
          <span>{money(cartTotal)}</span>
        </div>
        <Separator className="my-3" />
        <div className="flex justify-between text-base font-semibold text-[#26313A]">
          <span>Total</span>
          <span>{money(cartTotal)}</span>
        </div>
      </div>

      {hasStockIssue && (
        <p className="mt-3 text-sm text-red-600">
          Resolve the stock issues above in your cart before placing this order.
        </p>
      )}

      <Button
        className="mt-4 w-full bg-[#F0A93C] text-[#26313A] hover:bg-[#E09B2E]"
        onClick={handlePlaceOrder}
        disabled={hasStockIssue || placingOrder}
      >
        {placingOrder ? "Placing order…" : "Place order"}
      </Button>
    </div>
  );
}
