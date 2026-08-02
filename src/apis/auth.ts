import { apiClient, refreshClient } from "@/lib/http";
import { useAuthStore } from "@/stores/auth-store";
import { LoginInput } from "@/types";

export async function login(
  input: LoginInput,
): Promise<any> {
  const response = await apiClient.post(
    "/users/login",
    input,
  );

  const {
    user,
    accessToken,
  } = response.data.data;

  useAuthStore
    .getState()
    .setSession(accessToken, user);
  return response 
}

export async function logout(): Promise<void> {
  try {
    await refreshClient.post("/users/logout");
  } finally {
    useAuthStore
      .getState()
      .clearSession();

    if (typeof window !== "undefined") {
      window.location.replace("/login");
    }
  }
}


