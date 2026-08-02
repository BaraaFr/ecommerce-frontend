"use client";

import { useState } from "react";
import { Check, Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { useAddToCart } from "@/hooks/useCartQuery";
import {
  useAddToWishList,
  useRemoveFromWishList,
} from "@/hooks/useWishListQuery";
import { getDefaultVariant } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";

export default function ProductItem({ product, onNavigate, refetchProducts }) {
  const variant = getDefaultVariant(product);
  const inStock = !!variant && variant.stock > 0;
  const authUser = useAuthStore((state) => state.user);
  const variantInCart =
    (variant?.cartItems?.length ?? 0) > 0 &&
    variant?.cartItems?.[0].cart?.userId == authUser?.id;
  const wishListed =
    product?.wishlistItems?.find(
      (item: any) => item.userId === authUser?.id
    ) !== undefined;
  const router = useRouter();
  const { mutate: addToCart } = useAddToCart();
  const { mutate: addToWishlist } = useAddToWishList();
  const { mutate: removeFromWishList } = useRemoveFromWishList();

  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlisting, setWishlisting] = useState(false);

  const handleAddToCart = async (variantId: string) => {
    addToCart(variantId, {
      onSuccess: (response) => {
        if (response.success) {
          refetchProducts();
          toast.add({
            description: "Product added to cart",
            type: "success",
          });
        }
      },
      onError: (error) => {
        console.error("Error adding to cart", error);
      },
    });
  };

  const handleAddToWishList = async (productId: string) => {
    addToWishlist(productId, {
      onSuccess: (response) => {
        if (response.success) {
          refetchProducts();
          toast.add({
            description: "Product added to wishlist",
            type: "success",
          });
        }
      },
      onError: (error) => {
        console.error("Error adding to wishlist", error);
      },
    });
  };
  const handleRemoveFromWishList = async (productId: string) => {
    removeFromWishList(productId, {
      onSuccess: (response) => {
        if (response.success) {
          refetchProducts();
          toast.add({
            description: "Product added to wishlist",
            type: "success",
          });
        }
      },
      onError: (error) => {
        console.error("Error adding to wishlist", error);
      },
    });
  };

  return (
    <Card className="group flex flex-col overflow-hidden border-[#E3DED2] transition-shadow hover:shadow-md">
      <div className="relative h-40 w-full overflow-hidden bg-[#FFFCF7]">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="text-sm text-[#B8B0A0]">No image</span>
          </div>
        )}

        <Button
          onClick={() => {
            wishListed
              ? handleRemoveFromWishList(product.id)
              : handleAddToWishList(product.id);
          }}
          disabled={wishlisting}
          aria-label={wishListed ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-opacity hover:bg-white disabled:opacity-50`}
        >
          <Heart
            className={`h-4 w-4 ${
              wishListed ? "fill-red-500 text-red-500" : "text-[#5B6570]"
            }`}
          />
        </Button>

        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/60 to-transparent p-2 transition-transform duration-200 group-hover:translate-y-0">
          <Button
            className={`mt-2  w-full gap-2 ${
              variantInCart
                ? "bg-[#DCEEF5] text-[#26313A] hover:bg-[#DCEEF5]"
                : "bg-[#F0A93C] text-[#26313A] hover:bg-[#E09B2E]"
            }`}
            onClick={
              variantInCart
                ? () => router.push("/carts")
                : () => handleAddToCart(variant.id)
            }
            disabled={!inStock || addingToCart}
          >
            {variantInCart ? (
              <Check className="h-4 w-4" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
            {!inStock
              ? "Out of stock"
              : addingToCart
              ? "Adding…"
              : variantInCart
              ? "In cart"
              : "Add to cart"}
          </Button>
        </div>
      </div>

      <CardHeader onClick={onNavigate} className="cursor-pointer">
        <CardTitle className="line-clamp-1">{product.title}</CardTitle>
      </CardHeader>
      <CardContent
        className="flex-1 flex flex-col gap-2 cursor-pointer"
        onClick={onNavigate}
      >
        <p className="text-sm text-muted-foreground line-clamp-2">
          {product.description}
        </p>
        <div className="mt-auto flex items-center justify-between">
          <p className="font-bold">
            {variant ? `$${Number(variant.price).toFixed(2)}` : "—"}
          </p>
          {variant && (
            <span
              className={`text-xs ${
                variant.stock > 0 ? "text-green-600" : "text-red-500"
              }`}
            >
              {variant.stock > 0 ? `${variant.stock} in stock` : "Out of stock"}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
