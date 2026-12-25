import { apiClient } from "./client";
import type { ApiResponse } from "../types/api";
import type {
  Conversation,
  CreateConversationRequest,
  UpdateConversationRequest,
} from "../types/conversation";
import type { Message } from "../types/message";

export const getConversations = async (): Promise<Conversation[]> => {
  const response = await apiClient.get<ApiResponse<Conversation[]>>(
    "/conversations"
  );

  return response.data.data;
};

export const createConversation = async (
  request: CreateConversationRequest
): Promise<Conversation> => {
  const response = await apiClient.post<ApiResponse<Conversation>>(
    "/conversations",
    request
  );

  return response.data.data;
};

export const updateConversation = async (
  conversationId: number,
  request: UpdateConversationRequest
): Promise<Conversation> => {
  const response = await apiClient.put<ApiResponse<Conversation>>(
    `/conversations/${conversationId}`,
    request
  );

  return response.data.data;
};

export const getMessages = async (
  conversationId: number
): Promise<Message[]> => {
  const response = await apiClient.get<ApiResponse<Message[]>>(
    `/conversations/${conversationId}/messages`
  );

  return response.data.data;
};

export const deleteConversation = async (
  conversationId: number
): Promise<void> => {
  await apiClient.delete(`/conversations/${conversationId}`);
};
