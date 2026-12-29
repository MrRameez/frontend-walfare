
import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/appServices.js';
import ConfirmModal from '../../components/common/ConfirmModal.jsx';
import {
  EmptyState,
  ErrorBanner,
  PageLoader,
} from '../../components/common/LoadingState.jsx';
import {
  formatDate,
  formatStatusLabel,
  getErrorMessage,
} from '../../utils/formatters.js';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');

  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};

      if (search.trim()) {
        params.search = search.trim();
      }

      if (role !== 'all') {
        params.role = role;
      }

      const list = await adminService.getUsers(params);
      setUsers(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load users.'));
    } finally {
      setLoading(false);
    }
  }, [search, role]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const handleToggleBlock = async () => {
    if (!target) return;

    setBusy(true);

    try {
      if (target.isBlocked) {
        await adminService.unblockUser(target._id);
        toast.success(`${target.name} has been unblocked.`);
      } else {
        await adminService.blockUser(target._id);
        toast.success(`${target.name} has been blocked.`);
      }

      setTarget(null);
      await load();
    } catch (err) {
      toast.error(
        getErrorMessage(err, 'Could not update user status.')
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          User management
        </h1>

        <p className="mt-1 text-sm text-[#4B5563]">
          Search registered accounts, filter by role, and manage access status.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8E4] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, organization, or city..."
            className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
          >
            <option value="all">All roles</option>
            <option value="donor">Donors</option>
            <option value="receiver">Receivers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading users..." />
      ) : error ? (
        <ErrorBanner message={error} onRetry={load} />
      ) : users.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Try adjusting your search or role filter."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8E4] bg-[#F8FAF9] text-xs font-medium text-[#6B7280]">
                <tr>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0F4F1]">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-[#FAFCFB]">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#1F2937]">
                        {u.name || 'Unknown User'}
                      </p>

                      <p className="text-xs text-[#6B7280]">
                        {u.email}
                      </p>
                    </td>

                    <td className="py-3 px-4 text-[#4B5563] whitespace-nowrap">
                      {formatStatusLabel(u.role)}
                    </td>

                    <td className="py-3 px-4 text-[#4B5563]">
                      {u.organizationName || '—'}
                    </td>

                    <td className="py-3 px-4 text-[#4B5563] whitespace-nowrap">
                      {u.city || '—'}
                    </td>

                    <td className="py-3 px-4 text-[#6B7280] tabular-nums whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>

                    <td
                      className={`py-3 px-4 font-medium whitespace-nowrap ${
                        u.isBlocked
                          ? 'text-red-700'
                          : 'text-[#166534]'
                      }`}
                    >
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {u.role !== 'admin' ? (
                        <button
                          type="button"
                          onClick={() => setTarget(u)}
                          className={`text-xs font-medium hover:underline ${
                            u.isBlocked
                              ? 'text-[#166534]'
                              : 'text-red-700'
                          }`}
                        >
                          {u.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      ) : (
                        <span className="text-xs text-[#9CA3AF]">
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(target)}
        title={
          target?.isBlocked
            ? 'Unblock user account?'
            : 'Block user account?'
        }
        description={
          target?.isBlocked
            ? `Restore login and platform access for ${target?.name}.`
            : `Suspend login and active requests for ${target?.name}. You can restore access later.`
        }
        confirmLabel={
          target?.isBlocked ? 'Unblock User' : 'Block User'
        }
        destructive={!target?.isBlocked}
        loading={busy}
        onConfirm={handleToggleBlock}
        onClose={() => setTarget(null)}
      />
    </div>
  );
}
