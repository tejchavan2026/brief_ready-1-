import React, { useState } from 'react';
import { Sparkles, Menu, X, ArrowRight, LogIn, LogOut, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function BriefReadyLogo({ className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-[#CB3CFF] via-[#7F25FB] to-[#00C2FF] flex items-center justify-center shadow-[0_0_20px_-4px_rgba(203,60,255,0.65)]">
        <Sparkles className="h-5 w-5 text-white" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display font-extrabold text-lg tracking-tight text-white">
          Brief<span className="gradient-text">Ready</span>
        </span>
        <span className="text-[10px] font-medium text-[#7E89AC] tracking-wide">
          AI Brief Studio
        </span>
      </div>
    </div>
  );
}

export default function Navbar({
  onGetStarted,
  isAuthenticated = false,
  onLoginClick,
  onSignUpClick,
  onLogoutClick,
  userDisplayName = '',
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'About', href: '#about' },
  ];

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#081028]/85 backdrop-blur-xl border-b border-[#172757]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href="#home" className="focus:outline-none">
            <BriefReadyLogo />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#AEB9E1] hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {userDisplayName && (
                  <span className="text-xs font-semibold text-[#AEB9E1] px-3 py-1.5 rounded-xl bg-[#0B1739] border border-[#1B2C5E]">
                    {userDisplayName}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="gradient-btn px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 group"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Open Dashboard
                </button>
                {onLogoutClick && (
                  <button
                    type="button"
                    onClick={onLogoutClick}
                    className="px-3.5 py-2.5 rounded-xl border border-[#243773] bg-[#0B1739] text-xs font-semibold text-[#AEB9E1] hover:text-white hover:border-[#FF5A65]/50 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log Out
                  </button>
                )}
              </>
            ) : (
              <>
                {onLoginClick && (
                  <button
                    type="button"
                    onClick={onLoginClick}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-[#AEB9E1] hover:text-white hover:bg-[#0B1739] border border-transparent hover:border-[#1B2C5E] inline-flex items-center gap-1.5 transition-all"
                  >
                    <LogIn className="h-4 w-4" />
                    Log In
                  </button>
                )}
                <button
                  type="button"
                  onClick={onSignUpClick || onGetStarted}
                  className="gradient-btn px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 group"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-[#AEB9E1] hover:text-white hover:bg-[#0B1739] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden border-t border-[#172757]"
            >
              <div className="py-4 space-y-2">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={handleLinkClick}
                    className="block px-3 py-2 rounded-lg text-sm font-medium text-[#AEB9E1] hover:text-white hover:bg-[#0B1739]"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="pt-2 space-y-2">
                  {!isAuthenticated && onLoginClick && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onLoginClick();
                      }}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#243773] bg-[#0B1739] text-sm font-semibold text-white hover:border-[#CB3CFF]/50 inline-flex items-center justify-center gap-2"
                    >
                      <LogIn className="h-4 w-4" />
                      Log In
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onGetStarted();
                    }}
                    className="w-full gradient-btn px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    {isAuthenticated ? 'Open Dashboard' : 'Get Started'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  {isAuthenticated && onLogoutClick && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onLogoutClick();
                      }}
                      className="w-full px-4 py-2 rounded-xl border border-[#FF5A65]/40 text-xs font-semibold text-[#FF5A65] hover:bg-[#FF5A65]/10 inline-flex items-center justify-center gap-1.5"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Log Out
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
