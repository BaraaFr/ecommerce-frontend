import { InternalAxiosRequestConfig } from "axios";

export interface ListQuery {
    search_query?: string;
    page?: number;
    per_page?: number;
}

export interface LoginInput {
    email: string;
    password: string;
  }
export  interface RetryableRequest
  extends InternalAxiosRequestConfig {
  _retry?: boolean;
}