function ErrorState({ title = "Unable to load movies", message, onRetry, compact = false }) {
  return (
    <div className={`error-state ${compact ? "error-state-compact" : ""}`} role="alert">
      <span className="status-icon" aria-hidden="true">⚠</span>
      <h2>{title}</h2>
      <p>{message || "Please check your connection and try again."}</p>
      {onRetry && (
        <button className="button button-primary" type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorState;
