"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";
import {
  useRemoveFromCart,
  useGetCartItems,
  useUpdateCartItem,
} from "@/hooks/useCartQuery";
import { toast } from "@/components/ui/toast";
import { money } from "@/lib/utils";
import CartRow from "@/components/core/cart/cartRow";


export default function CartPage() {
  const router = useRouter();
  const { data: cart, isLoading, error, refetch } = useGetCartItems();

  const { mutate: updateCartQuantity } = useUpdateCartItem();

  const { mutate: removeItem } = useRemoveFromCart();

  const [busyItemId, setBusyItemId] = useState<string | null>(null);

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

  const handleQuantityChange = (itemId: string, action: string) => {
    const payload = {
      id: itemId,
      action,
    };
    updateCartQuantity(payload, {
      onSuccess: (res) => {
        if (res.success) {
          refetch();
        }
      },
    });
  };

  const handleRemove = (itemId: string) => {
    if (busyItemId) return;
    setBusyItemId(itemId);
    removeItem(itemId, {
      onSuccess: (res) => {
        if (res.success) {
          refetch();
          toast.add({ description: "Item removed from cart", type: "success" });
        }
      },
      onError: () =>
        toast.add({
          description: "Couldn't remove item. Try again.",
          type: "destructive",
        }),
      onSettled: () => setBusyItemId(null),
    });
  };

  if (error) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-10 flex flex-col items-center gap-4 text-center">
        <p className="text-[#5B6570]">Couldn't load your cart.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-24 w-24 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-8 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <button
        onClick={() => router.push("/products")}
        className="mb-6 flex items-center gap-1.5 text-sm font-medium text-[#5B6570] transition-colors hover:text-[#26313A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Continue shopping
      </button>

      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-[#26313A]">
        Your Cart {itemCount > 0 && `(${itemCount})`}
      </h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <ShoppingBag className="h-10 w-10 text-[#E3DED2]" />
          <p className="text-[#5B6570]">Your cart is empty.</p>
          <Button variant="outline" onClick={() => router.push("/products")}>
            Browse products
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="rounded-xl border border-[#E3DED2] bg-white px-4 md:col-span-2">
            {items
              .sort((item: any) => item.createdAt)
              .map((item: any) => (
                <CartRow
                  key={item.id}
                  item={item}
                  onQuantityChange={handleQuantityChange}
                  onRemove={handleRemove}
                  busy={busyItemId === item.id}
                />
              ))}
          </div>

          <div className="h-fit rounded-xl border border-[#E3DED2] bg-[#FFFCF7] p-5">
            <h2 className="mb-4 font-semibold text-[#26313A]">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#5B6570]">
                <span>
                  Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                </span>
                <span>{money(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-[#5B6570]">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between text-base font-semibold text-[#26313A]">
              <span>Total</span>
              <span>{money(cartTotal)}</span>
            </div>
            <Button
              className="mt-5 w-full bg-[#F0A93C] text-[#26313A] hover:bg-[#E09B2E]"
              onClick={() => router.push("/checkout")}
            >
              Proceed to checkout
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
