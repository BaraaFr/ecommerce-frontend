import { addToCart, getCartItems, removeFromCart, update } from "@/apis/cart";
import { useMutation, useQuery } from "@tanstack/react-query";

const useGetCartItems = (enabled = true) => {
    const { data, error, isError, isLoading, refetch } = useQuery({
        queryKey: ["getCartItems"],
        queryFn: async () => {
            return await getCartItems();
        },
        enabled: enabled,
    });

    return {
        data,
        error,
        isError,
        isLoading,
        refetch
    };
};

const useAddToCart = () => {
    const { mutate, isPending } = useMutation({
        mutationFn: async (variantId: string) =>
            await addToCart(variantId),
    });

    return {
        mutate,
        isPending
    };
};

const useRemoveFromCart = () => {
    const { mutate, isPending } = useMutation({
        mutationFn: async (id: string) =>
            await removeFromCart(id),
    });

    return {
        mutate,
        isPending
    };
};

const useUpdateCartItem = () => {
    const { mutate, isPending } = useMutation({
        mutationFn: async (data: { id: string; action: string }) =>
            await update(data),
    });

    return {
        mutate,
        isPending
    };
};

export {
    useAddToCart,
    useGetCartItems,
    useUpdateCartItem,
    useRemoveFromCart
}