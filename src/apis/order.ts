import { apiClient } from "../lib/http"

const source = "orders"

const placeOrder = async (): Promise<any> => {
    const response = await apiClient.post(`/${source}`)
    return response.data
}

export { placeOrder };
