
function ThinkingIndicator() {
  return (
    <div className="thinking-indicator" role="status" aria-live="polite">
      <div className="thinking-avatar">HI</div>

      <div className="thinking-content">
        <span className="thinking-label">Housing Intelligence</span>

        <div className="thinking-animation">
          <span />
          <span />
          <span />
          <span className="thinking-text">Analyzing your request...</span>
        </div>
      </div>
    </div>
  );
}

export default ThinkingIndicator;
