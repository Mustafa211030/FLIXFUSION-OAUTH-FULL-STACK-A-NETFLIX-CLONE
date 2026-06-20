// FlixFusion: shared fallback UI for "nothing to show" states — empty
// search results, an empty watchlist, a network error with a retry
// button. One component instead of bespoke empty-states per page keeps
// the visual language consistent across the whole app.
const EmptyState = ({ title, message, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center text-center py-20 px-6">
    <h3 className="text-xl font-semibold text-flix-text mb-2">{title}</h3>
    {message && <p className="text-flix-muted mb-6 max-w-md">{message}</p>}
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="px-5 py-2.5 rounded-md bg-flix-gradient text-white font-medium hover:opacity-90 transition"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
