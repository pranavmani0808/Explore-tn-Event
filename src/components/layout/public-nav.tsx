import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Compass,
  Map,
  Route,
  BookOpen,
  CalendarDays,
  Search,
  Bookmark,
  Sparkles,
  User,
  Menu,
  X,
  ExternalLink
} from 'lucide-react';

export const PublicNav: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Destinations', href: 'https://explore-tn-ochre.vercel.app/destinations', external: true, icon: Compass },
    { label: 'Map Explorer', href: 'https://explore-tn-ochre.vercel.app/map', external: true, icon: Map },
    { label: 'Trails & Routes', href: 'https://explore-tn-ochre.vercel.app/routes', external: true, icon: Route },
    { label: 'Travel Guides', href: 'https://explore-tn-ochre.vercel.app/guides', external: true, icon: BookOpen },
    { label: 'Events', href: '/events', external: false, icon: CalendarDays, highlight: true },
    { label: 'Saved', href: 'https://explore-tn-ochre.vercel.app/saved', external: true, icon: Bookmark },
    { label: 'Plan Route', href: 'https://explore-tn-ochre.vercel.app/ai-plan', external: true, icon: Sparkles },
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
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              if (item.external) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors"
                  >
                    <Icon className="size-3.5" />
                    <span>{item.label}</span>
                  </a>
                );
              }
              return (
                <NavLink
                  key={item.label}
                  to={item.href}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                        : 'text-zinc-300 hover:text-white hover:bg-zinc-800/60'
                    }`
                  }
                >
                  <Icon className="size-3.5 text-emerald-400" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* Right Action: Account */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="https://explore-tn-ochre.vercel.app/login"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition-colors"
            >
              <User className="size-3.5 text-zinc-400" />
              <span>Account</span>
            </a>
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
            if (item.external) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800"
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </a>
              );
            }
            return (
              <NavLink
                key={item.label}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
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
