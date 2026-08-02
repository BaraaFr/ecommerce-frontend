"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart } from "lucide-react";
import {
  useGetWishListProducts,
  useRemoveFromWishList,
} from "@/hooks/useWishListQuery";
import { toast } from "@/components/ui/toast";
import WishlistRow from "@/components/core/wishlist/wishlistRow";
import { useAddToCart } from "@/hooks/useCartQuery";
import { getDefaultVariant } from "@/lib/utils";

function WishLists() {
  const router = useRouter();
  const { data, isLoading, error, refetch } = useGetWishListProducts();
  const { mutate: removeFromWishlist } = useRemoveFromWishList();

  const [removingId, setRemovingId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const { mutate: addToCart } = useAddToCart();
  const wishlistItems = data ?? [];

  const handleRemove = (
    wishlistItemId: string,
    productId: string,
    title: string
  ) => {
    if (removingId) return;
    setRemovingId(wishlistItemId);

    removeFromWishlist(productId, {
      onSuccess: (res) => {
        if (res.success) {
          toast.add({ description: `${title} removed from wishlist` });
          refetch();
          setRemovingId(null);
        }
      },
    });
  };

  const handleAddToCart = async (product: any, variant: any) => {
    const defaultVariant = getDefaultVariant(product);
    if (!defaultVariant) return;
    setAddingId(defaultVariant?.id);
    addToCart(defaultVariant?.id, {
      onSuccess: (response) => {
        if (response.success) {
          refetch();
          toast.add({
            description: "Product added to cart",
            type: "success",
          });
          setAddingId(null);
        }
      },
      onError: (error) => {
        console.error("Error adding to cart", error);
      },
    });
  };

  if (error) {
    return (
      <div className="p-6 flex flex-col items-center gap-4 text-center">
        <p className="text-muted-foreground">
          Something went wrong while loading your wishlist.
        </p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-[#26313A]">
        Wishlist {wishlistItems.length > 0 && `(${wishlistItems.length})`}
      </h1>

      {isLoading ? (
        <div className="divide-y divide-[#E3DED2] rounded-xl border border-[#E3DED2] px-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-4">
              <Skeleton className="h-20 w-20 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
              </div>
              <Skeleton className="h-9 w-24 rounded-md" />
            </div>
          ))}
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <Heart className="h-10 w-10 text-[#E3DED2]" />
          <p className="text-[#5B6570]">Your wishlist is empty.</p>
          <Button variant="outline" onClick={() => router.push("/products")}>
            Browse products
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E3DED2] bg-white px-4">
          {wishlistItems.map((item: any) => (
            <WishlistRow
              key={item.id}
              item={item}
              onRemove={handleRemove}
              removing={removingId === item.id}
              onAddToCart={handleAddToCart}
              addingToCart={addingId === item.product.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default WishLists;
