
interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: (content: string) => Promise<void>;
  disabled?: boolean;
}

function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
}: ChatInputProps) {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const content = value.trim();

    if (!content || disabled) {
      return;
    }

    try {
      await onSend(content);

      // Only clear the input if the user has not changed it
      // while the request was being processed.
      if (value === content) {
        onChange("");
      }
    } catch {
      // Keep the input content so the user can retry.
    }
  };

  return (
    <div className="chat-input-container">
      <form className="chat-input-form" onSubmit={handleSubmit}>
        <input
          className="chat-input"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ask anything about housing in Beijing..."
          disabled={disabled}
          aria-label="Message input"
        />

        <button
          className="send-button"
          type="submit"
          disabled={disabled || !value.trim()}
        >
          {disabled ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}

export default ChatInput;
