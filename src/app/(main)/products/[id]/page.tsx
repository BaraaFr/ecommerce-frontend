"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useGetProduct } from "@/hooks/useProductQuery";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Check,
  Heart,
  ImageOff,
  ShoppingCart,
  Star,
} from "lucide-react";
import { useAddToCart } from "@/hooks/useCartQuery";
import {
  useAddToWishList,
  useRemoveFromWishList,
} from "@/hooks/useWishListQuery";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "@/components/ui/toast";

export default function ProductDetails() {
  const params = useParams();
  const router = useRouter();

  const rawId = params?.id;
  const productId = Array.isArray(rawId) ? rawId[0] : rawId ?? null;
  const authUser = useAuthStore((state) => state.user);
  const {
    data: product,
    isLoading,
    isError,
    refetch,
  } = useGetProduct(productId, !!productId);
  const { mutate: addToCart } = useAddToCart();
  const { mutate: addToWishlist } = useAddToWishList();
  const { mutate: removeFromWishList } = useRemoveFromWishList();

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null
  );
  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlisting, setWishlisting] = useState(false);
  const wishListed =
    product?.wishlistItems?.find((item) => item.userId === authUser?.id) !==
    undefined;

  useEffect(() => {
    if (productId) refetch();
  }, [productId]);

  useEffect(() => {
    if (!isLoading && !isError && productId && !product?.id) {
      router.push("/products");
    }
  }, [product, isLoading, isError, productId, router]);

  const variants = product?.variants ?? [];
  const defaultVariant = variants.find((v:any) => v.isDefault) ?? variants[0];

  useEffect(() => {
    if (defaultVariant && !selectedVariantId) {
      setSelectedVariantId(defaultVariant.id);
    }
  }, [product?.id]);

  const activeVariant =
    variants.find((v: any) => v.id === selectedVariantId) ?? defaultVariant;

  const activeVariantInCart =
    (activeVariant?.cartItems?.length ?? 0) > 0 &&
    activeVariant?.cartItems?.[0].cart?.userId == authUser?.id;

  const attributeKeys = useMemo(
    () =>
      Array.from(
        new Set(variants.flatMap((v) => Object.keys(v.attributes ?? {})))
      ),
    [variants]
  );

  const sortedVariants = useMemo(
    () => [...variants].sort((a, b) => a.sortOrder - b.sortOrder),
    [variants]
  );

  if (!productId) {
    return (
      <div className="container mx-auto px-4 py-10 text-center text-[#5B6570]">
        No product selected.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-5xl px-4 py-8 space-y-6">
        <Skeleton className="h-5 w-32" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-10 flex flex-col items-center gap-4 text-center">
        <p className="text-[#5B6570]">Couldn't load this product.</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }

  if (!product?.id) {
    return null;
  }

  const inStock = !!activeVariant && activeVariant.stock > 0;

  const handleAddToCart = async () => {
    if (!activeVariant || !inStock || addingToCart || activeVariantInCart)
      return;
    setAddingToCart(true);
    try {
      await addToCart(selectedVariantId, {
        onSuccess: (res) => {
          if (res.success) {
            toast.add({
              description: `${product.title} (${activeVariant.name}) added to cart`,
              type: "success",
            });
            refetch();
          }
        },
      });
    } catch {
      toast.add({
        description: "Couldn't add to cart. Try again.",
        type: "destructive",
      });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleAddToWishList = () => {
    addToWishlist(product.id, {
      onSuccess: (res) => {
        if (res.success) {
          refetch();
          toast.add({
            type: "success",
            description: `product added to wishlist`,
          });
        }
      },
    });
  };

  const handleRemoveFromWishList = () => {
    removeFromWishList(product.id, {
      onSuccess: (res) => {
        if (res.success) {
          refetch();
          toast.add({
            type: "success",
            description: `product removed from wishlist`,
          });
        }
      },
    });
  };

  function stockBadge(stock: number) {
    if (stock <= 0) {
      return (
        <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
          Out of stock
        </Badge>
      );
    }
    if (stock <= 5) {
      return (
        <Badge className="bg-[#FBE7C6] text-[#7A5215] hover:bg-[#FBE7C6]">
          Low · {stock} left
        </Badge>
      );
    }
    return (
      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
        {stock} in stock
      </Badge>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 space-y-6">
      <button
        onClick={() => router.push("/products")}
        className="flex items-center gap-1.5 text-sm font-medium text-[#5B6570] transition-colors hover:text-[#26313A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </button>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="relative flex h-80 w-full items-center justify-center overflow-hidden rounded-xl border border-[#E3DED2] bg-[#FFFCF7]">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-[#B8B0A0]">
              <ImageOff className="h-10 w-10" />
              <span className="text-sm">No image uploaded</span>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#26313A]">
                {product.title}
              </h1>
              <p className="mt-1 text-sm text-[#9A9284]">/{product.slug}</p>
            </div>
            <Badge
              className={
                product.isActive
                  ? "bg-green-100 text-green-700 hover:bg-green-100"
                  : "bg-[#E3DED2] text-[#5B6570] hover:bg-[#E3DED2]"
              }
            >
              {product.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>

          <p className="text-sm leading-relaxed text-[#5B6570]">
            {product.description}
          </p>

          {activeVariant && (
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl font-bold text-[#26313A]">
                ${Number(activeVariant.price).toFixed(2)}
              </span>
              {stockBadge(activeVariant.stock)}
            </div>
          )}

          {variants.length > 1 && (
            <div className="space-y-3 pt-1">
              {attributeKeys.map((key: any) => {
                const seen = new Set<string>();
                const values = sortedVariants
                  .map((v) => v.attributes?.[key])
                  .filter((val): val is string => {
                    if (!val || seen.has(val)) return false;
                    seen.add(val);
                    return true;
                  });

                return (
                  <div key={key}>
                    <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-[#9A9284]">
                      {key}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {values.map((value) => {
                        const matchingVariant = sortedVariants.find((v) => {
                          if (v.attributes?.[key] !== value) return false;
                          return attributeKeys
                            .filter((k) => k !== key)
                            .every(
                              (k: any) =>
                                !activeVariant?.attributes?.[k] ||
                                v.attributes?.[k] ===
                                  activeVariant.attributes?.[k]
                            );
                        });
                        const isActive =
                          activeVariant?.attributes?.[key] === value;
                        const available =
                          matchingVariant && matchingVariant.stock > 0;
                        const matchingInCart =
                          (matchingVariant?.cartItems?.length ?? 0) > 0;

                        return (
                          <button
                            key={value}
                            disabled={!matchingVariant}
                            onClick={() =>
                              matchingVariant &&
                              setSelectedVariantId(matchingVariant.id)
                            }
                            className={`relative rounded-md border px-3 py-1.5 text-sm transition-colors ${
                              isActive
                                ? "border-[#F0A93C] bg-[#F0A93C] text-[#26313A] font-medium"
                                : matchingVariant
                                ? "border-[#E3DED2] bg-white text-[#26313A] hover:border-[#F0A93C]"
                                : "border-[#E3DED2] bg-[#F6F4EE] text-[#B8B0A0] cursor-not-allowed line-through"
                            }`}
                            title={
                              !matchingVariant
                                ? "Not available in this combination"
                                : matchingInCart
                                ? "Already in your cart"
                                : undefined
                            }
                          >
                            {value}
                            {!available && matchingVariant
                              ? " (out of stock)"
                              : matchingInCart
                              ? " ✓"
                              : ""}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              className={`mt-2 gap-2 ${
                activeVariantInCart
                  ? "bg-[#DCEEF5] text-[#26313A] hover:bg-[#DCEEF5]"
                  : "bg-[#F0A93C] text-[#26313A] hover:bg-[#E09B2E]"
              }`}
              onClick={
                activeVariantInCart
                  ? () => router.push("/carts")
                  : handleAddToCart
              }
              disabled={!inStock || addingToCart}
            >
              {activeVariantInCart ? (
                <Check className="h-4 w-4" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {!inStock
                ? "Out of stock"
                : addingToCart
                ? "Adding…"
                : activeVariantInCart
                ? "In cart"
                : "Add to cart"}
            </Button>
            <Button
              className="mt-2 gap-2"
              variant="outline"
              onClick={
                wishListed ? handleRemoveFromWishList : handleAddToWishList
              }
              disabled={wishlisting}
            >
              <Heart
                className={`h-4 w-4 ${
                  wishListed ? "fill-red-500 text-red-500" : ""
                }`}
              />
              {wishListed ? "In wishlist" : "Add to wishlist"}
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="mb-3 text-lg font-semibold text-[#26313A]">
          Variants {variants.length > 0 && `(${variants.length})`}
        </h2>

        {variants.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-[#9A9284]">
              This product has no variants yet.
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#E3DED2]">
            <table className="w-full text-sm">
              <thead className="bg-[#FFFCF7] text-left text-xs uppercase tracking-wide text-[#9A9284]">
                <tr>
                  <th className="w-8 px-4 py-3" />
                  <th className="px-4 py-3 font-medium">Variant</th>
                  {attributeKeys.map((key: any) => (
                    <th key={key} className="px-4 py-3 font-medium capitalize">
                      {key}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Cart</th>
                </tr>
              </thead>
              <tbody>
                {sortedVariants.map((variant, i) => {
                  const selected = variant.id === activeVariant?.id;
                  const inCart = (variant.cartItems?.length ?? 0) > 0;
                  return (
                    <tr
                      key={variant.id}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`cursor-pointer border-t border-[#E3DED2] transition-colors ${
                        selected
                          ? "bg-[#FBE7C6]/60"
                          : i % 2 === 1
                          ? "bg-[#FBFAF6] hover:bg-[#F6F4EE]"
                          : "bg-white hover:bg-[#F6F4EE]"
                      }`}
                    >
                      <td className="px-4 py-3">
                        {selected && (
                          <Check className="h-4 w-4 text-[#F0A93C]" />
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#26313A]">
                        <div className="flex items-center gap-1.5">
                          {variant.isDefault && (
                            <Star className="h-3.5 w-3.5 fill-[#F0A93C] text-[#F0A93C]" />
                          )}
                          {variant.name}
                        </div>
                      </td>
                      {attributeKeys.map((key: any) => (
                        <td key={key} className="px-4 py-3 text-[#5B6570]">
                          {variant.attributes?.[key] ?? "—"}
                        </td>
                      ))}
                      <td className="px-4 py-3 font-mono text-xs text-[#9A9284]">
                        {variant.sku}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#26313A]">
                        ${Number(variant.price).toFixed(2)}
                      </td>
                      <td className="px-4 py-3">{stockBadge(variant.stock)}</td>
                      <td className="px-4 py-3">
                        {inCart && (
                          <Badge className="bg-[#DCEEF5] text-[#26313A] hover:bg-[#DCEEF5]">
                            In cart
                          </Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
