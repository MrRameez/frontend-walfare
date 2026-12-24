import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService.js';
import { getErrorMessage } from '../../utils/formatters.js';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setSubmitting(true);
    try {
      const data = await authService.forgotPassword(email.trim());
      setResult(data || { sent: true });
      toast.success('Reset instructions prepared.');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to start password reset.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="bg-white rounded-2xl border border-[#E2E8E4] p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">Forgot password</h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          Enter your account email to request a password reset link or token.
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-5 rounded-lg border border-[#10B981]/30 bg-[#ECFDF5] px-4 py-3 text-sm text-[#166534] space-y-2">
            <p>If an account matches that email, password reset instructions have been prepared.</p>
            {result.resetToken && (
              <p className="text-xs font-mono break-all">
                Preview reset token:{' '}
                <Link
                  to={`/reset-password?token=${encodeURIComponent(result.resetToken)}`}
                  className="underline font-semibold"
                >
                  {result.resetToken}
                </Link>
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@organization.org"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Request Reset'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs text-[#4B5563]">
          <Link to="/login" className="font-medium text-[#166534] hover:underline">
            Back to Sign In
          </Link>
          <Link to="/reset-password" className="font-medium text-[#166534] hover:underline">
            Have a token?
          </Link>
        </div>
      </div>
    </div>
  );
}
