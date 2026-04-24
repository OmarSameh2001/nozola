import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
} from "axios";

const url = process.env.NEXT_PUBLIC_API_BASE_URL || "";

let memoryAccessToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  memoryAccessToken = token;
};

export const getAccessToken = () => memoryAccessToken;

const axiosInstance: AxiosInstance = axios.create({
  baseURL: url + "/api",
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  if (memoryAccessToken) {
    config.headers = config.headers || {};
    (config.headers as Record<string, string>).Authorization =
      `Bearer ${memoryAccessToken}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (AxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { data } = await axiosAuth.post(
          "/user/refresh",
          {},
          { withCredentials: true },
        );
        memoryAccessToken = data?.accessToken ?? null;

        originalRequest.headers = originalRequest.headers || {};
        if (memoryAccessToken) {
          (originalRequest.headers as Record<string, string>).Authorization =
            `Bearer ${memoryAccessToken}`;
        }
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        memoryAccessToken = null;
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

const axiosAuth: AxiosInstance = axios.create({
  baseURL: url + "/api",
  withCredentials: true,
});

export { axiosAuth, axiosInstance };
