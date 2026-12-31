import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService.js';
import { getErrorMessage } from '../../utils/formatters.js';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!token.trim()) {
      setError('Reset token is required.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await authService.resetPassword({ token: token.trim(), newPassword });
      toast.success('Password reset successful. Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reset password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="bg-white rounded-2xl border border-[#E2E8E4] p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">Reset password</h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          Enter your reset token and choose a new password.
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="rp-token" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Reset Token
            </label>
            <input
              id="rp-token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste your reset token"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            />
          </div>
          <div>
            <label htmlFor="rp-new" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              New Password
            </label>
            <input
              id="rp-new"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            />
          </div>
          <div>
            <label htmlFor="rp-confirm" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Confirm New Password
            </label>
            <input
              id="rp-confirm"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting ? 'Updating password...' : 'Reset Password'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#4B5563]">
          <Link to="/login" className="font-medium text-[#166534] hover:underline">
            Return to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
