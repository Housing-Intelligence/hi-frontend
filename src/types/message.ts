export type MessageRole = "USER" | "ASSISTANT";

export interface Message {
  id: number;
  conversationId: number;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface ChatRequest {
  content: string;
}

export interface ChatResponse {
  conversationId: number;
  userMessage: Message;
  assistantMessage: Message;
}
