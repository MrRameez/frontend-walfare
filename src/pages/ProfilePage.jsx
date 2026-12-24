import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { authService } from '../services/authService.js';
import { formatStatusLabel, getErrorMessage } from '../utils/formatters.js';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    organizationName: user?.organizationName || '',
    accountType: user?.accountType || '',
    address: user?.address || '',
    city: user?.city || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profile);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]';

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          Profile & security
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          {user?.email} · {formatStatusLabel(user?.role)} account
        </p>
      </div>

      <form onSubmit={handleProfileSave} className="bg-white rounded-xl border border-[#E2E8E4] p-6 sm:p-7 space-y-4">
        <h2 className="text-base font-semibold text-[#1F2937]">Account details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pf-name" className="block text-sm font-medium text-[#1F2937] mb-1.5">Full Name</label>
            <input
              id="pf-name"
              type="text"
              value={profile.fullName}
              onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="pf-phone" className="block text-sm font-medium text-[#1F2937] mb-1.5">Phone</label>
            <input
              id="pf-phone"
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="pf-org" className="block text-sm font-medium text-[#1F2937] mb-1.5">Organization Name</label>
            <input
              id="pf-org"
              type="text"
              value={profile.organizationName}
              onChange={(e) => setProfile((p) => ({ ...p, organizationName: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="pf-city" className="block text-sm font-medium text-[#1F2937] mb-1.5">City</label>
            <input
              id="pf-city"
              type="text"
              value={profile.city}
              onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="pf-addr" className="block text-sm font-medium text-[#1F2937] mb-1.5">Address</label>
          <input
            id="pf-addr"
            type="text"
            value={profile.address}
            onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      <form onSubmit={handlePasswordSave} className="bg-white rounded-xl border border-[#E2E8E4] p-6 sm:p-7 space-y-4">
        <h2 className="text-base font-semibold text-[#1F2937]">Change password</h2>
        <div>
          <label htmlFor="pw-curr" className="block text-sm font-medium text-[#1F2937] mb-1.5">Current Password</label>
          <input
            id="pw-curr"
            type="password"
            required
            value={passwords.currentPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pw-new" className="block text-sm font-medium text-[#1F2937] mb-1.5">New Password</label>
            <input
              id="pw-new"
              type="password"
              required
              value={passwords.newPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="pw-conf" className="block text-sm font-medium text-[#1F2937] mb-1.5">Confirm Password</label>
            <input
              id="pw-conf"
              type="password"
              required
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg disabled:opacity-60"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
