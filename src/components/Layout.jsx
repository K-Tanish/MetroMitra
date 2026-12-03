import React from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/app', label: 'Commuter App', badge: 'Mobile' },
  { to: '/operator', label: 'Operator Dashboard', badge: 'B2G / PPP' },
  { to: '/brand', label: 'Brand Portal', badge: 'Local Shops' },
];

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1" aria-hidden="true">
              <span className="w-2.5 h-6 rounded-full bg-metro-purple" />
              <span className="w-2.5 h-6 rounded-full bg-metro-aqua" />
              <span className="w-2.5 h-6 rounded-full bg-metro-pink" />
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight text-sm sm:text-base">
                Metro Mitra
              </span>
              <span className="hidden md:inline-block ml-2 text-xs text-slate-500">
                Pune Metro · Purple · Aqua · Pink
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main surfaces">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Simulated data
            </span>
            <span>Prototype shared state across Maha-Metro &amp; PITCMRL</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-metro-purple" /> Purple
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-metro-aqua" /> Aqua
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-metro-pink" /> Pink
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
