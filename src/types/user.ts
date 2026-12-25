export interface UserResponse {
  id: number;
  email: string;
  username: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserRequest {
  email: string;
  username: string;
}