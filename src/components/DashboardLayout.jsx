import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  Kanban,
  Home,
  Menu,
  X,
  AlertCircle,
  CheckCircle2,
  Database,
  Trash2,
  FileText,
  UserCircle,
  LogOut,
  Search,
  ChevronRight,
} from 'lucide-react';
import { BriefReadyLogo } from './Navbar.jsx';

export default function DashboardLayout({
  activeView,
  onNavigate,
  savedProjects,
  selectedProjectId,
  onSelectProject,
  onRequestDeleteProject,
  onBackToLanding,
  apiHealth,
  user = null,
  onSignOut,
  searchQuery = '',
  onSearchChange,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new-analysis', label: 'New Analysis', icon: PlusCircle },
    { id: 'saved-projects', label: 'All Briefs', icon: FolderKanban, count: savedProjects.length },
    { id: 'board', label: 'Board View', icon: Kanban },
    { id: 'profile', label: 'Account Settings', icon: UserCircle },
  ];

  const displayName = user?.fullName || user?.email || 'Account';
  const initials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleNav = (id) => {
    onNavigate(id);
    setSidebarOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#081028] border-r border-[#172757]">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#172757]/80">
        <button
          type="button"
          onClick={onBackToLanding}
          className="text-left focus:outline-none"
          title="Back to BriefReady Landing Page"
        >
          <BriefReadyLogo />
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#7E89AC] hover:text-white hover:bg-[#0B1739]"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Sidebar Search Bar (Dashdark X style) */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-[#7E89AC] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange?.(e.target.value);
              if (activeView === 'report' || activeView === 'profile') {
                onNavigate('saved-projects');
              }
            }}
            placeholder="Search for..."
            aria-label="Sidebar search"
            className="w-full rounded-xl dash-input pl-9 pr-3 py-2 text-xs"
          />
        </div>
      </div>

      {/* Primary CTA */}
      <div className="px-4 py-2">
        <button
          type="button"
          onClick={() => handleNav('new-analysis')}
          className="w-full gradient-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
        >
          <PlusCircle className="h-4 w-4" />
          New Project Analysis
        </button>
      </div>

      {/* Navigation Links with Framer Motion active indicator */}
      <nav className="px-3 pt-2 space-y-1" aria-label="Workspace navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive ? 'text-white font-semibold' : 'text-[#AEB9E1] hover:text-white hover:bg-[#0B1739]/60'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-nav-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[#0B1739] border border-[#243773] shadow-[inset_3px_0_0_0_#CB3CFF]"
                />
              )}
              <span className="relative z-10 flex items-center gap-2.5">
                <Icon className={`h-4 w-4 ${isActive ? 'text-[#CB3CFF]' : 'text-[#7E89AC]'}`} />
                {item.label}
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`relative z-10 text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    isActive
                      ? 'bg-[#CB3CFF]/20 text-[#E89EFF] border border-[#CB3CFF]/30'
                      : 'bg-[#0A1330] text-[#7E89AC] border border-[#1B2C5E]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Access to Saved Briefs */}
      <div className="mt-5 px-4 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7E89AC]">
            Recent Briefs
          </span>
          <span className="text-[11px] text-[#7E89AC]">{savedProjects.length} saved</span>
        </div>

        {savedProjects.length === 0 ? (
          <p className="text-xs text-[#7E89AC] py-3 px-2 leading-relaxed">
            No saved briefs yet. Analysed projects appear here for quick access.
          </p>
        ) : (
          <div className="space-y-1 pb-4">
            {savedProjects.slice(0, 8).map((project) => {
              const title = project.analysis?.projectOverview?.projectName || 'Untitled Project';
              const isSelected = activeView === 'report' && selectedProjectId === project.id;
              return (
                <div
                  key={project.id}
                  className={`group flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#CB3CFF]/15 text-white font-semibold border border-[#CB3CFF]/30'
                      : 'text-[#AEB9E1] hover:bg-[#0B1739] hover:text-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(project);
                      setSidebarOpen(false);
                    }}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left"
                  >
                    <FileText
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-[#CB3CFF]' : 'text-[#7E89AC]'
                      }`}
                    />
                    <span className="truncate">{title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestDeleteProject(project);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-[#7E89AC] hover:text-[#FF5A65] hover:bg-[#FF5A65]/10 transition-all"
                    title="Delete project"
                    aria-label={`Delete ${title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Status + User Card */}
      <div className="p-4 border-t border-[#172757] space-y-2.5 bg-[#060B1D]/60">
        <div className="grid grid-cols-2 gap-2">
          <div
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] border ${
              apiHealth.unreachable
                ? 'bg-[#FF5A65]/10 border-[#FF5A65]/30 text-[#FF5A65]'
                : apiHealth.apiKeyConfigured
                ? 'bg-[#05C168]/10 border-[#05C168]/30 text-[#05C168]'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}
          >
            {apiHealth.apiKeyConfigured && !apiHealth.unreachable ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="font-semibold truncate">
              {apiHealth.unreachable
                ? 'API Offline'
                : apiHealth.apiKeyConfigured
                ? 'Gemini Live'
                : 'No Key'}
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] border ${
              apiHealth.unreachable
                ? 'bg-[#FF5A65]/10 border-[#FF5A65]/30 text-[#FF5A65]'
                : 'bg-[#00C2FF]/10 border-[#00C2FF]/30 text-[#00C2FF]'
            }`}
          >
            <Database className="h-3.5 w-3.5 shrink-0" />
            <span className="font-semibold truncate">
              {apiHealth.unreachable ? 'DB Offline' : 'SQLite DB'}
            </span>
          </div>
        </div>

        {user && (
          <div className="rounded-xl border border-[#1B2C5E] bg-[#0B1739] p-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className="flex items-center gap-2.5 min-w-0 text-left flex-1 group"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#CB3CFF] to-[#7F25FB] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-glow-sm">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate group-hover:text-[#E89EFF] transition-colors">
                  {displayName}
                </p>
                <p className="text-[11px] text-[#7E89AC] truncate flex items-center gap-0.5">
                  Account settings <ChevronRight className="h-3 w-3" />
                </p>
              </div>
            </button>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="p-1.5 rounded-lg text-[#7E89AC] hover:text-[#FF5A65] hover:bg-[#FF5A65]/10 transition-colors shrink-0"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#7E89AC] hover:bg-[#0B1739] hover:text-white transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          Back to Home Page
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#081028] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen no-print">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#040817]/75 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-72 max-w-[85vw] h-full z-10"
            >
              {renderSidebarContent()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#081028]">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#081028]/85 backdrop-blur-xl border-b border-[#172757] px-4 sm:px-6 lg:px-8 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#AEB9E1] hover:text-white hover:bg-[#0B1739]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-white">
              {activeView === 'overview' && 'Analytics & Workspace'}
              {activeView === 'new-analysis' && 'New Project Analysis'}
              {activeView === 'saved-projects' && 'All Project Briefs'}
              {activeView === 'board' && 'Briefs Kanban Board'}
              {activeView === 'report' && 'Project Analysis Report'}
              {activeView === 'profile' && 'Profile & Account Settings'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {user && (
              <button
                type="button"
                onClick={() => handleNav('profile')}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#1B2C5E] bg-[#0B1739] hover:border-[#CB3CFF]/40 text-xs font-semibold text-white transition-colors"
              >
                <span className="h-5 w-5 rounded-full bg-gradient-to-br from-[#CB3CFF] to-[#7F25FB] text-white text-[10px] font-bold flex items-center justify-center">
                  {initials}
                </span>
                <span className="max-w-[130px] truncate">{displayName}</span>
              </button>
            )}
            {activeView !== 'new-analysis' && (
              <button
                type="button"
                onClick={() => handleNav('new-analysis')}
                className="gradient-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Create report</span>
              </button>
            )}
          </div>
        </header>

        {/* Missing API Key / Server Notice Banner */}
        {(apiHealth.unreachable || !apiHealth.apiKeyConfigured) && (
          <div className="mx-4 sm:mx-6 lg:mx-8 mt-5 no-print">
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 flex items-start gap-3 text-sm text-amber-200">
              <AlertCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">
                  {apiHealth.unreachable
                    ? 'Backend server is not reachable on /api'
                    : 'Gemini API key is not configured'}
                </p>
                <p className="text-xs text-amber-200/80 mt-0.5 leading-relaxed">
                  {apiHealth.unreachable
                    ? 'Start the Express backend server (npm run dev or npm run server) so BriefReady can run live Gemini analyses.'
                    : 'Add your GEMINI_API_KEY inside the .env file in the project root and restart the server to enable AI analysis.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView + (activeView === 'report' ? `-${selectedProjectId || ''}` : '')}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
