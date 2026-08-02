"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, ImageOff, ShoppingCart, X } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { getDefaultVariant } from "@/lib/utils";

export default function WishlistRow({ item, onRemove, removing, onAddToCart, addingToCart }: any) {
  const product = item.product;
  const variant = getDefaultVariant(product);
  const inStock = !!variant && variant.stock > 0;
  const router = useRouter();
  const authUser = useAuthStore((state) => state.user);
  
  const isInCart =
    variant?.cartItems?.some((ci: any) => ci.cart?.userId === authUser?.id) ?? false;

  return (
    <div className="flex items-center gap-4 border-b border-[#E3DED2] py-4 last:border-b-0">
      <div
        onClick={() => router.push(`/products/${product.id}`)}
        className="relative h-20 w-20 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#E3DED2] bg-[#FFFCF7]"
      >
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.title} className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageOff className="h-5 w-5 text-[#B8B0A0]" />
          </div>
        )}
      </div>

      <div
        onClick={() => router.push(`/products/${product.id}`)}
        className="min-w-0 flex-1 cursor-pointer"
      >
        <p className="truncate font-medium text-[#26313A]">{product.title}</p>
        <p className="truncate text-sm text-[#9A9284]">{product.description}</p>
        {!product.isActive && (
          <span className="mt-1 inline-block rounded bg-[#E3DED2] px-1.5 py-0.5 text-xs text-[#5B6570]">
            Unavailable
          </span>
        )}
      </div>

      <div className="hidden w-28 flex-shrink-0 text-right sm:block">
        <p className="font-semibold text-[#26313A]">
          {variant ? `$${Number(variant.price).toFixed(2)}` : "—"}
        </p>
        <p className={`text-xs ${inStock ? "text-green-600" : "text-red-500"}`}>
          {inStock ? `${variant.stock} in stock` : "Out of stock"}
        </p>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2">
        <Button
          size="sm"
          onClick={isInCart ? () => router.push("/carts") : () => onAddToCart(product, variant)}
          disabled={!inStock || addingToCart}
          className={`gap-1.5 disabled:bg-[#E3DED2] disabled:text-[#9A9284] ${
            isInCart
              ? "bg-[#DCEEF5] text-[#26313A] hover:bg-[#DCEEF5]"
              : "bg-[#F0A93C] text-[#26313A] hover:bg-[#E09B2E]"
          }`}
        >
          {isInCart ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <ShoppingCart className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {!inStock
              ? "Out of stock"
              : addingToCart
              ? "Adding…"
              : isInCart
              ? "In cart"
              : "Add to cart"}
          </span>
        </Button>
        <button
          onClick={() => onRemove(item.id, product.id, product.title)}
          disabled={removing}
          aria-label="Remove from wishlist"
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[#9A9284] transition-colors hover:bg-[#F6F4EE] hover:text-red-600 disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}