import { login, logout } from "@/apis/auth";
import { useMutation } from "@tanstack/react-query";

const useLogin = () => {
  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: (data: { email: string; password: string }) => login(data),
  });

  return {
    mutate,
    isSuccess,
    isPending,
  };
};

const useLogout = () => {
  const { mutate, data, isPending, isSuccess } = useMutation({
    mutationFn: () => logout(),
  });

  return {
    mutate,
    data,
    isSuccess,
    isPending,
  };
};

export { useLogin ,useLogout};
