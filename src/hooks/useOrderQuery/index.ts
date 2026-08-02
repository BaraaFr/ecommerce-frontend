import { useMutation } from "@tanstack/react-query";
import { placeOrder } from "@/apis/order";

const usePlaceOrder = () => {
    const { mutate, data, isPending, isSuccess } = useMutation({
        mutationFn: () => placeOrder(),
    });

    return {
        mutate,
        data,
        isSuccess,
        isPending,
    };
};

export { usePlaceOrder };
