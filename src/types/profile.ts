export interface HousingPreferences {
  budget?: {
    max?: number | null;
    currency?: string;
    period?: string;
  };
  environment?: {
    quiet?: boolean;
    green?: boolean;
  };
}

export interface UserProfileResponse {
  userId: number;
  explicitPreferences: HousingPreferences;
  inferredPreferences: Record<string, unknown>;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UpdateUserProfileRequest {
  explicitPreferences: HousingPreferences;
}