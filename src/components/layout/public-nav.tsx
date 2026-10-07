import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  CalendarDays,
  Bookmark,
  Sparkles,
  User,
  Menu,
  X
} from 'lucide-react';

export const PublicNav: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Events Discovery', href: '/events', icon: CalendarDays },
    { label: 'My Bookings & History', href: '/my-participations', icon: Bookmark },
    { label: 'Live Attendees & Check-in', href: '/admin/attendees', icon: Sparkles },
    { label: 'Manage Events', href: '/admin/events', icon: CalendarDays },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#090d12]/80 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/events" className="flex items-center gap-2.5 group">
            <div className="size-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold group-hover:bg-emerald-500 group-hover:text-black transition-all">
              TN
            </div>
            <div>
              <span className="font-bold text-white text-base tracking-tight">ExploreTN</span>
              <span className="ml-1 text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-semibold">
                Events
              </span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <div className="hidden lg:flex items-center gap-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.label}
                  to={item.href}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm font-bold'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
                    }`
                  }
                >
                  <Icon className="size-3.5 text-emerald-400" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* Right Action: My Participations & Badge */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              to="/my-participations"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition-colors border border-zinc-800"
            >
              <User className="size-3.5 text-emerald-400" />
              <span>My Passes</span>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 lg:hidden"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0d121a] border-b border-zinc-800 px-4 pt-2 pb-4 space-y-1 text-xs">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all ${
                    isActive
                      ? 'font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`
                }
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </nav>
  );
};
