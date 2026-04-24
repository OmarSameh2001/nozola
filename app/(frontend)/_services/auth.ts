import {
  ForgotPasswordDto,
  LoginDto,
  LoginResponse,
  MeResponse,
  RefreshResponse,
  RegisterDto,
  RegisterResponse,
  ResetPasswordDto,
} from "../_dto/user";
import { axiosAuth, axiosInstance, setAccessToken } from "./axios";

export const register = async (dto: RegisterDto) => {
  const { data } = await axiosAuth.post<RegisterResponse>("/user/register", dto);
  if (data.token) setAccessToken(data.token);
  return data;
};

export const login = async (dto: LoginDto) => {
  const { data } = await axiosAuth.post<LoginResponse>("/user/login", dto, {
    withCredentials: true,
  });
  if (data.accessToken) setAccessToken(data.accessToken);
  return data;
};

export const refresh = async () => {
  const { data } = await axiosAuth.post<RefreshResponse>(
    "/user/refresh",
    {},
    { withCredentials: true },
  );
  if (data.accessToken) setAccessToken(data.accessToken);
  return data;
};

export const fetchMe = async () => {
  const { data } = await axiosInstance.get<MeResponse>("/user/me");
  return data;
};

export const forgotPassword = async (dto: ForgotPasswordDto) => {
  const { data } = await axiosAuth.post<{ message: string }>(
    "/user/forgot-password",
    dto,
  );
  return data;
};

export const resetPassword = async (dto: ResetPasswordDto) => {
  const { data } = await axiosAuth.post<{ message: string }>(
    "/user/reset-password",
    dto,
  );
  return data;
};

export const verifyEmail = async (token: string) => {
  const { data } = await axiosAuth.get<{ message: string }>(
    `/user/verify-email?token=${encodeURIComponent(token)}`,
  );
  return data;
};

export const resendVerifyEmail = async () => {
  const { data } = await axiosInstance.post<{ message: string }>(
    "/user/verify-email/resend",
  );
  return data;
};

export const logoutLocal = () => {
  setAccessToken(null);
};
