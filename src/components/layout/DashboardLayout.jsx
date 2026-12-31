
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  Inbox,
  Search,
  ClipboardList,
  Users,
  BarChart3,
  MessageSquare,
  Compass,
  UserCircle,
  LogOut,
  Menu,
  X,
  Home,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import NotificationMenu from '../common/NotificationMenu.jsx';
import { formatStatusLabel } from '../../utils/formatters.js';

function getNavItems(role) {
  if (role === 'donor') {
    return [
      { to: '/donor', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/donor/create', label: 'Create Donation', icon: PlusCircle },
      { to: '/donor/donations', label: 'My Donations', icon: Package },
      { to: '/donor/requests', label: 'Incoming Requests', icon: Inbox },
      { to: '/ai/recommendations', label: 'AI Recommendations', icon: Compass },
      { to: '/ai/chat', label: 'AI Assistant', icon: MessageSquare },
      { to: '/profile', label: 'Profile & Security', icon: UserCircle },
    ];
  }

  if (role === 'receiver') {
    return [
      { to: '/receiver', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/receiver/browse', label: 'Browse Donations', icon: Search },
      { to: '/receiver/requests', label: 'My Requests', icon: ClipboardList },
      { to: '/ai/recommendations', label: 'AI Recommendations', icon: Compass },
      { to: '/ai/chat', label: 'AI Assistant', icon: MessageSquare },
      { to: '/profile', label: 'Profile & Security', icon: UserCircle },
    ];
  }

  return [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/donations', label: 'Donations', icon: Package },
    { to: '/admin/requests', label: 'Requests', icon: ClipboardList },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/ai/chat', label: 'AI Assistant', icon: MessageSquare },
    { to: '/profile', label: 'Profile & Security', icon: UserCircle },
  ];
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = getNavItems(user?.role);

  const handleLogout = async () => {
    // Prevent multiple logout requests.
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();

      toast.success('Signed out successfully');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          'Could not sign out. Please try again.'
      );
    } finally {
      // Re-enable the button after the API response.
      setLoggingOut(false);
    }
  };

  const displayName = user?.name || 'User';
  const displayInitials = displayName.slice(0, 2).toUpperCase();

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8E4]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2E8E4]">
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-[#166534] whitespace-nowrap"
        >
          FoodBridge AI
        </Link>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 text-gray-500 hover:text-gray-800 rounded-lg"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav
        className="flex-1 px-3 py-5 space-y-1 overflow-y-auto"
        aria-label="Dashboard navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#ECFDF5] text-[#166534]'
                    : 'text-[#4B5563] hover:bg-[#F3F6F4] hover:text-[#1F2937]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E2E8E4] space-y-1">
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#4B5563] hover:bg-[#F3F6F4] hover:text-[#1F2937] transition-colors"
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>Public Website</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-busy={loggingOut}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-700 transition-colors ${
            loggingOut
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-red-50'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAF9] text-[#1F2937]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black/40"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2E8E4] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[#4B5563] hover:bg-[#ECFDF5] rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1F2937] truncate">
                {formatStatusLabel(user?.role)} Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <NotificationMenu />

            <Link
              to="/profile"
              className="flex items-center gap-2.5 pl-2 border-l border-[#E2E8E4] hover:opacity-85 transition-opacity"
            >
              <div className="w-8 h-8 rounded-lg bg-[#166534] text-white text-xs font-semibold flex items-center justify-center uppercase">
                {displayInitials}
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-[#1F2937] leading-tight truncate max-w-[140px]">
                  {displayName}
                </p>

                <p className="text-xs text-[#6B7280] leading-tight truncate max-w-[140px]">
                  {user?.organizationName ||
                    user?.city ||
                    formatStatusLabel(user?.role)}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-7 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
