
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { getDashboardPath } from '../../config/api.js';
import { getErrorMessage } from '../../utils/formatters.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);

    try {
      const user = await login({
        email: email.trim(),
        password,
      });

      toast.success(`Welcome back, ${user?.name || 'User'}`);

      const redirectTo = location.state?.from?.pathname;

      navigate(
        redirectTo || getDashboardPath(user?.role),
        { replace: true }
      );
    } catch (err) {
      setError(
        getErrorMessage(err, 'Invalid email or password.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="bg-white rounded-2xl border border-[#E2E8E4] p-7 sm:p-8">

        <h1 className="font-display text-2xl font-bold tracking-tight text-[#1F2937]">
          Sign in to FoodBridge AI
        </h1>

        <p className="mt-2 text-sm text-[#4B5563]">
          Access your donor, receiver, or administrator workspace.
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">

          {/* Email */}
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-[#1F2937] mb-1.5"
            >
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@organization.org"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">

              <label
                htmlFor="login-password"
                className="text-sm font-medium text-[#1F2937]"
              >
                Password
              </label>

              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#166534] hover:underline"
              >
                Forgot password?
              </Link>

            </div>

            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 pr-11 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                title={
                  showPassword ? 'Hide password' : 'Show password'
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#166534] transition-colors"
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c5 0 9 7 9 7a13.16 13.16 0 0 1-3.15 3.94" />
                    <path d="M6.61 6.61C3.42 8.5 2 12 2 12s4 7 10 7a10.9 10.9 0 0 0 4.39-.93" />
                    <path d="m2 2 20 20" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-[#4B5563]">
          New to FoodBridge AI?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#166534] hover:underline"
          >
            Create an account
          </Link>
        </p>

      </div>
    </div>
  );
}
