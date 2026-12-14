import axios from "axios";
import { env } from "@/config/env";
import { attachInterceptors } from "@/services/api/interceptors";

export const axiosInstance = axios.create({
  baseURL: env.apiUrl,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

attachInterceptors(axiosInstance);
