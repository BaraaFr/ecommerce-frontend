import { apiClient } from "@/lib/http";
import { ListQuery } from "@/types";
const source = "products"

const getProducts = async (query:ListQuery): Promise<any> => {
    const response = await apiClient.get(`/${source}`,{
        params: query,
    });
    return response.data.data;
};

const getProduct = async (id: string): Promise<any> => {
    const response = await apiClient.get(`/${source}/${id}`);
    return response.data.data;
};
export {
    getProducts,
    getProduct
}