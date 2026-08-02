import { apiClient } from "@/lib/http";

const source = "carts"

const getCartItems = async (): Promise<any> => {
    const response = await apiClient.get(`/${source}/`)
    return response.data.data
}

const addToCart = async (variantId: string): Promise<any> => {
    const response = await apiClient.put(`/${source}/variants/${variantId}`);
    return response.data;
};

const removeFromCart = async (id: string): Promise<any> => {
    const response = await apiClient.delete(`/${source}/${id}`);
    return response.data;
};

const update = async (data: {
    id: string;
    action: string
}): Promise<any> => {
    const response = await apiClient.put(`/${source}`, data);
    return response.data;
};

export {
    addToCart,
    getCartItems,
    update,
    removeFromCart
}