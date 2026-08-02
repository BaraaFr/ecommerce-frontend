import { addToWishList, getWishListProducts, removeFromWishList } from "@/apis/wishList";
import { useMutation, useQuery } from "@tanstack/react-query";

const useGetWishListProducts = () => {
    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ["wishListProducts"],
        queryFn: async () => await getWishListProducts(),
    });

    return {
        data,
        isLoading,
        refetch,
        error
    };
}

const useAddToWishList = () => {
    const { mutate, isPending } = useMutation({
        mutationFn: async (productId: string) =>
            await addToWishList(productId),
    });

    return {
        mutate,
        isPending
    };
};

const useRemoveFromWishList = () => {
    const { mutate, isPending } = useMutation({
        mutationFn: async (productId: string) =>
            await removeFromWishList(productId),
    });

    return {
        mutate,
        isPending
    };
};

export {
    useAddToWishList,
    useGetWishListProducts,
    useRemoveFromWishList
}