import { useMutation } from "@tanstack/react-query";
import { loginJwt } from "@/apis/auth";

const useLogin = () => {
  const { mutate, data, isPending, isSuccess } = useMutation({
    mutationFn: (data: { email: string; password: string }) => loginJwt(data),
  });

  return {
    mutate,
    data,
    isSuccess,
    isPending,
  };
};

export { useLogin };
