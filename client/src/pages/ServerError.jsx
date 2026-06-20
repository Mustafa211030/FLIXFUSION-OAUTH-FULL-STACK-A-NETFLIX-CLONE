import Logo from '../components/common/Logo.jsx';

// FlixFusion: distinct from ErrorBoundary's inline fallback — this is a
// full-page error state for when the whole app fails to boot (e.g. the
// API is completely unreachable), surfaced manually rather than thrown
// as a React render error.
const ServerError = ({ onRetry }) => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
    <Logo className="h-8 mb-8" />
    <h1 className="text-3xl font-bold mb-4">Something went wrong on our end</h1>
    <p className="text-flix-muted mb-8 max-w-md">
      FlixFusion's servers aren't responding right now. This is on us, not you.
    </p>
    <button
      onClick={onRetry || (() => window.location.reload())}
      className="px-5 py-2.5 rounded-md bg-flix-gradient text-white font-medium hover:opacity-90 transition"
    >
      Try Again
    </button>
  </div>
);

export default ServerError;
