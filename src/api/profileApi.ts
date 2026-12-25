import { apiClient } from "./client";
import type { ApiResponse } from "../types/api";
import type {
  UserProfileResponse,
  UpdateUserProfileRequest,
} from "../types/profile.ts";

export const getUserProfile = async (): Promise<UserProfileResponse> => {
  const response = await apiClient.get<ApiResponse<UserProfileResponse>>(
    "/users/me/profile"
  );

  return response.data.data;
};

export const updateUserProfile = async (
  request: UpdateUserProfileRequest
): Promise<UserProfileResponse> => {
  const response = await apiClient.put<ApiResponse<UserProfileResponse>>(
    "/users/me/profile",
    request
  );

  return response.data.data;
};
