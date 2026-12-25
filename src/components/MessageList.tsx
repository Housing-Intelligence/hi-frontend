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
      {messages.map((message) => (
        <div
          key={message.id}
          className={`message-item ${
            message.role === "USER" ? "user" : "assistant"
          }`}
        >
          <span className="message-role">
            {message.role === "USER" ? "You" : "Housing Intelligence"}
          </span>

          <div className="message-bubble">
            {message.content}
          </div>
        </div>
      ))}
    </div>
  );
}

export default MessageList;
