import axios from "axios";
import { env } from "../../config/env";
import { setupInterceptors } from "./interceptors";

export const axiosInstance = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true, 
  headers: { "Content-Type": "application/json" },
});

setupInterceptors(axiosInstance);
