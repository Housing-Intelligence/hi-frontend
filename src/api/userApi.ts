import { apiClient } from "./client";
import type { ApiResponse } from "../types/api";
import type { UserResponse, UpdateUserRequest } from "../types/user";

export const getCurrentUser = async (): Promise<UserResponse> => {
  const response = await apiClient.get<ApiResponse<UserResponse>>(
    "/users/me"
  );

  return response.data.data;
};

export const updateCurrentUser = async (
  request: UpdateUserRequest
): Promise<UserResponse> => {
  const response = await apiClient.put<ApiResponse<UserResponse>>(
    "/users/me",
    request
  );

  return response.data.data;
};
