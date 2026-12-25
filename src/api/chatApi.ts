import { apiClient } from "./client";
import type { ApiResponse } from "../types/api";
import type { ChatRequest, ChatResponse } from "../types/message";

export const sendMessage = async (
  conversationId: number,
  request: ChatRequest
): Promise<ChatResponse> => {
  const response = await apiClient.post<ApiResponse<ChatResponse>>(
    `/conversations/${conversationId}/chat`,
    request
  );

  return response.data.data;
};
