import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Logo from '../components/common/Logo.jsx';
import useAuth from '../hooks/useAuth.js';

const Login = () => {
  const { login } = useAuth();
  const [searchParams] = useSearchParams();

  // FlixFusion Auth: this is where Step 5's `failureRedirect` query param
  // actually gets read — a failed Google login lands the user back here
  // with ?error=auth_failed in the URL, and we surface it as a toast.
  useEffect(() => {
    if (searchParams.get('error') === 'auth_failed') {
      toast.error('Google sign-in failed. Please try again.');
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-flix-bg px-6">
      <Logo className="h-10 mb-8" />
      <div className="bg-flix-surface rounded-lg p-8 w-full max-w-sm text-center shadow-2xl">
        <h1 className="text-xl font-semibold mb-2">Welcome back</h1>
        <p className="text-flix-muted text-sm mb-6">Sign in to keep watching.</p>
        <button
          onClick={login}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-md bg-white text-flix-bg font-semibold hover:bg-white/90 transition"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z" />
            <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18z" />
            <path fill="#FBBC05" d="M3.97 10.71A5.4 5.4 0 0 1 3.68 9c0-.59.1-1.17.29-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.04l3.01-2.33z" />
            <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z" />
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
};

export default Login;
