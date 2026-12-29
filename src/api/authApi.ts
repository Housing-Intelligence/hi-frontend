import { authApiClient } from "./client";
import type { ApiResponse } from "../types/api";
import type { LoginRequest, LoginResponse } from "../types/auth";

export const login = async (
  request: LoginRequest
): Promise<LoginResponse> => {
  const response = await authApiClient.post<
    ApiResponse<LoginResponse>
  >("/auth/login", request);

  return response.data.data;
};
