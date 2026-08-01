import { useAuthStore } from "../stores/auth-store";
import { redirect } from "next/navigation";

const setAuth = (newAuth: { token: string; user?: any }): void => {
  if (typeof window === "undefined") return;
  try {
    const { token } = newAuth;
    // Set cookie with no expiry (session-based)
    document.cookie = `auth_token=${token}; Path=/; Secure; SameSite=Lax;`;

    // Optionally save user to localStorage
    if (newAuth.user) {
      setAuthUser(newAuth.user)
    }
  } catch (error) {
    console.error("Error setting authentication data:", error);
    throw error;
  }
};

const setAuthUser = (user) => {
    if (typeof window === "undefined") return;
    try {
      useAuthStore.getState().setUser(user);
    } catch (error) {
      console.error("Error setting authentication data:", error);
      throw error;
    }
  }

const getAuthUser = (): any | null => {
  if (typeof window === "undefined") return null;

  try {
    const userStr = localStorage.getItem("auth-user");
    const user = userStr ? JSON.parse(userStr) : null;

    return user;
  } catch (error) {
    console.error("Error getting authentication data:", error);
    return null;
  }
};

const isValidJwtToken = (token: string): boolean => {
  //check if the authToken follows characteristics of a JWT
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  try {
    const [header, payload] = parts;
    const base64UrlRegex = /^[A-Za-z0-9-_]+$/;

    if (!base64UrlRegex.test(header) || !base64UrlRegex.test(payload))
      return false;

    const decodedPayload = JSON.parse(
      Buffer.from(payload, "base64").toString("utf-8")
    );

    const currentTime = Math.floor(Date.now() / 1000);
    if (decodedPayload.exp && decodedPayload.exp < currentTime) return false;

    return true;
  } catch (error) {
    return false;
  }
};

const clearAuth = async () => {
  if (typeof window === "undefined") return;

  try {
    document.cookie = `auth_token=;Path=/;Expires=Thu, 01 Jan 1970 00:00:00 GMT;`;
    localStorage.clear();
    redirect('/login')
  } catch (error) {
    console.error("Error clearing authentication data:", error);
    throw error;
  }
};

const getAuthToken = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    const cookies = document.cookie.split("; ").reduce((acc, cookie) => {
      const [key, value] = cookie.split("=");
      acc[key] = value;
      return acc;
    }, {} as Record<string, string>);

    return cookies["auth_token"] || null;
  } catch (error) {
    throw error;
  }
};

const isAuth = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const authToken = getAuthToken();
    if (!authToken || !isValidJwtToken(authToken)) return false;

    return true;
  } catch (error) {
    throw error;
  }
};


export {
  setAuth,
  clearAuth,
  getAuthToken,
  isAuth,
  getAuthUser,
  isValidJwtToken,
};
