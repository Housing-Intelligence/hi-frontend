
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Sparkles, UserRound } from "lucide-react";
import type { Message } from "../types/message";

interface MessageListProps {
  messages: Message[];
}

function MessageList({ messages }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="empty-state">
        <h2>Start a conversation</h2>
        <p>Ask anything about Beijing housing.</p>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => {
        const isUser = message.role === "USER";

        return (
          <div
            key={message.id}
            className={`message-item ${isUser ? "user" : "assistant"}`}
          >
            <div className="message-heading">
              <div
                className={`message-avatar ${
                  isUser ? "user-avatar" : "ai-avatar"
                }`}
              >
                {isUser ? (
                  <UserRound size={15} strokeWidth={2} />
                ) : (
                  <Sparkles size={15} strokeWidth={2} />
                )}
              </div>

              <span className="message-role">
                {isUser ? "You" : "Housing Intelligence"}
              </span>
            </div>

            <div className="message-bubble">
              {isUser ? (
                message.content
              ) : (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default MessageList;
