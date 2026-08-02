import { getProduct, getProducts } from "@/apis/product";
import { ListQuery } from "@/types";
import { useQuery } from "@tanstack/react-query";

const useGetProducts = (query: ListQuery, enabled = true) => {
    const { data, error, isLoading,isFetching,  refetch } = useQuery({
        queryKey: ["getProducts"],
        queryFn: async () => {
            return await getProducts(query);
        },
        enabled: enabled,
    });

    return {
        data,
        error,
        isFetching,
        isLoading,
        refetch
    };
};

const useGetProduct = (id: string, enabled = true) => {
    const { data, error, isError, isLoading, refetch } = useQuery({
        queryKey: ["getProduct", id],
        queryFn: async () => {
            return await getProduct(id);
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

export {
    useGetProducts,
    useGetProduct
}