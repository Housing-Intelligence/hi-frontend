import { Sparkles } from "lucide-react";

function ThinkingIndicator() {
  return (
    <div className="message-item assistant thinking-indicator">
      <div className="message-heading">
        <div className="message-avatar ai-avatar">
          <Sparkles size={15} strokeWidth={2} />
        </div>

        <span className="message-role">
          Housing Intelligence
        </span>
      </div>

      <div className="thinking-content">
        <div className="thinking-animation" aria-label="AI is thinking">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

export default ThinkingIndicator;
