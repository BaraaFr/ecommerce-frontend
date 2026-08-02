import axios, {
  type AxiosError,
} from "axios";

import { useAuthStore } from "@/stores/auth-store";
import { RetryableRequest } from "@/types";
import { hasCookie } from "./utils";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});


let refreshPromise: Promise<string> | null =
  null;

async function requestNewAccessToken(): Promise<string> {
  const response = await refreshClient.post(
    "/users/refresh",
  );

  const {
    accessToken,
    user,
  } = response.data.data;

  useAuthStore
    .getState()
    .setSession(accessToken, user);

  return accessToken;
}

apiClient.interceptors.request.use((config) => {
  const accessToken =
    useAuthStore.getState().accessToken;

  if (accessToken) {
    config.headers.Authorization =
      `Bearer ${accessToken}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest =
      error.config as
        | RetryableRequest
        | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const status = error.response?.status;

    const isAuthEndpoint =
      originalRequest.url?.includes(
        "/users/login",
      ) ||
      originalRequest.url?.includes(
        "/users/refresh",
      ) ||
      originalRequest.url?.includes(
        "/users/logout",
      );

    if (
      status !== 401 ||
      originalRequest._retry ||
      isAuthEndpoint
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      /*
       * Multiple API calls may fail together. They all wait
       * for one refresh request instead of rotating the same
       * refresh token multiple times.
       */
      if (!refreshPromise) {
        refreshPromise =
          requestNewAccessToken().finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken =
        await refreshPromise;

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      useAuthStore
        .getState()
        .clearSession();

      if (typeof window !== "undefined") {
        window.location.replace("/login");
      }

      return Promise.reject(refreshError);
    }
  },
);

export async function bootstrapSession(): Promise<void> {
  try {
    const store = useAuthStore.getState();

    //do not call refresh until user interact (loggedIn, LoggedOut , SessionExpired)
    if (!hasCookie("session_hint")) {
      store.clearSession();
      store.setInitialized(true);
      return;
    }

    await requestNewAccessToken();
  } catch {
    useAuthStore
      .getState()
      .clearSession();
  } finally {
    useAuthStore
      .getState()
      .setInitialized(true);
  }
}

