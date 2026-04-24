export type UserRole = "user" | "owner" | "admin";
export type UserStatus = "active" | "banned";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  type: UserRole;
  emailVerified?: boolean;
}

export interface User {
  _id: string;
  email: string;
  name: string;
  type: UserRole;
  status: UserStatus;
  banReason?: string;
  bannedAt?: string;
  emailVerified: boolean;
  favorites?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  type?: "user" | "owner";
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

export interface RefreshResponse {
  accessToken: string;
  type?: UserRole;
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  user: AuthUser;
  token: string;
}

export interface MeResponse {
  message: string;
  user: User;
}
