import axios from "axios";
import { getAuthToken, isAuth } from "./auth";

const axiosInstance = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  if (isAuth()) {
    config.headers.Authorization = `Bearer ${getAuthToken()}`;
  }

  if (config.data instanceof FormData) {
    // Remove default Content-Type for FormData
    delete config.headers["Content-Type"];
  }
  return config;
});

export default axiosInstance;
