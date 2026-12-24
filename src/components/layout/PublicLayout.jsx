import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { getDashboardPath } from '../../config/api.js';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/about', label: 'About' },
  { to: '/ai/recommendations', label: 'AI Match' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const { user, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryHref = isAuthenticated ? getDashboardPath(user?.role) : '/register';
  const primaryLabel = isAuthenticated ? 'Dashboard' : 'Get Started';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#1F2937]">
      <header className="sticky top-0 z-30 bg-[#F8FAF9]/95 backdrop-blur-sm border-b border-[#E2E8E4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#166534] whitespace-nowrap shrink-0"
          >
            FoodBridge AI
          </Link>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[#166534] ${
                    isActive ? 'text-[#166534] underline underline-offset-8 decoration-2' : 'text-[#4B5563]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={primaryHref}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {primaryLabel}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 text-[#1F2937] hover:bg-[#ECFDF5] rounded-lg transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#E2E8E4] bg-white px-4 py-4 space-y-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-[#ECFDF5] text-[#166534]' : 'text-[#4B5563] hover:bg-gray-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-[#EEF2EF] flex flex-col gap-2">
              {!isAuthenticated && (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 text-center text-sm font-medium text-[#166534] border border-[#166534]/25 rounded-lg"
                >
                  Sign In
                </Link>
              )}
              <Link
                to={primaryHref}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-center text-sm font-medium text-white bg-[#166534] rounded-lg"
              >
                {primaryLabel}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-[#E2E8E4] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <p className="font-display text-lg font-bold tracking-tight text-[#166534]">FoodBridge AI</p>
              <p className="mt-3 text-sm text-[#4B5563] max-w-sm leading-relaxed">
                Connecting food donors, restaurants, NGOs, charities, and local communities to redirect surplus food safely and quickly.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1F2937]">Platform</p>
              <ul className="mt-3 space-y-2 text-sm text-[#4B5563]">
                <li><Link to="/explore" className="hover:text-[#166534]">Explore Donations</Link></li>
                <li><Link to="/ai/recommendations" className="hover:text-[#166534]">AI Recommendations</Link></li>
                <li><Link to="/ai/chat" className="hover:text-[#166534]">AI Assistant</Link></li>
                <li><Link to="/about" className="hover:text-[#166534]">About Us</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1F2937]">Account</p>
              <ul className="mt-3 space-y-2 text-sm text-[#4B5563]">
                <li><Link to="/login" className="hover:text-[#166534]">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-[#166534]">Create Account</Link></li>
                <li><Link to="/contact" className="hover:text-[#166534]">Contact Support</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-[#EEF2EF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
            <p>© {new Date().getFullYear()} FoodBridge AI. All rights reserved.</p>
            <p>Built for responsible surplus food redistribution.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
