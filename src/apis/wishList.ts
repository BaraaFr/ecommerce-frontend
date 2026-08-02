import { apiClient } from "@/lib/http";

const source = "wishlists"

const getWishListProducts = async (): Promise<any> => {
    const response = await apiClient.get(`/${source}`);
    return response.data.data;
};

const addToWishList = async (productId: string): Promise<any> => {
    const response = await apiClient.put(`/${source}/products/${productId}`);
    return response.data;
};

const removeFromWishList = async (productId: string): Promise<any> => {
    const response = await apiClient.delete(`/${source}/products/${productId}`);
    return response.data;
};
export {
    addToWishList,
    removeFromWishList,
    getWishListProducts
}